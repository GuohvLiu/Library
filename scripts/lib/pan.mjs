import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PAN_ROOT, SKIP_EXT } from "../pan.config.mjs";

const TOKEN_URL = "https://openapi.baidu.com/oauth/2.0/token";
const FILE_API = "https://pan.baidu.com/rest/2.0/xpan/file";
const PAN_WEB = "https://pan.baidu.com";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const root = fileURLToPath(new URL("../..", import.meta.url));
const CACHE = path.join(root, ".cache", "pan-token.json");

// 收件规则：不合规的在入口挡掉，后面每一步都不用再想它
const SKIP_NAME = new Set([".ds_store", "thumbs.db", "desktop.ini"]);
const SKIP_SUFFIX = [".crdownload", ".part"];

let cachedToken = null;
let cachedBdstoken = null;

function cookieHeader() {
  const bduss = process.env.BAIDU_BDUSS || process.env.BDUSS;
  const stoken = process.env.BAIDU_STOKEN || process.env.STOKEN;

  if (!bduss || !stoken) return null;

  return `BDUSS=${bduss}; STOKEN=${stoken}`;
}

async function bdstoken() {
  if (cachedBdstoken) return cachedBdstoken;

  const res = await fetch(
    `${PAN_WEB}/api/gettemplatevariable?clienttype=0&app_id=250528&web=1&fields=["bdstoken"]`,
    { headers: { Cookie: cookieHeader(), "User-Agent": UA } },
  );

  const body = await res.json();

  if (body.errno !== 0) {
    throw new Error(`取 bdstoken 失败：errno=${body.errno}，多半是 cookie 过期了`);
  }

  cachedBdstoken = body.result.bdstoken;
  return cachedBdstoken;
}

async function readCache() {
  try {
    return JSON.parse(await fs.readFile(CACHE, "utf8"));
  } catch {
    return null;
  }
}

async function writeCache(data) {
  await fs.mkdir(path.dirname(CACHE), { recursive: true });
  await fs.writeFile(CACHE, JSON.stringify(data, null, 2));
}

async function exchange(refresh) {
  const params = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refresh,
    client_id: process.env.BAIDU_API_KEY,
    client_secret: process.env.BAIDU_SECRET_KEY,
  });

  const res = await fetch(`${TOKEN_URL}?${params}`);
  return res.json();
}

export async function refreshToken() {
  if (cachedToken) return cachedToken;

  const cache = await readCache();
  if (cache?.access_token && cache.expires_at > Date.now() + 60_000) {
    cachedToken = cache.access_token;
    return cachedToken;
  }

  const seed = process.env.BAIDU_REFRESH_TOKEN;
  let body = await exchange(cache?.refresh_token || seed);

  // 缓存里那枚已经用过、.env.local 里是新换的，回头再试一次
  if (!body.access_token && cache?.refresh_token && seed && cache.refresh_token !== seed) {
    body = await exchange(seed);
  }

  if (!body.access_token) {
    throw new Error(`换票失败：${body.error ?? ""} ${body.error_description ?? ""}`.trim());
  }

  // 新票到手立刻落盘，refresh_token 用一次就作废，丢了只能重新授权
  await writeCache({
    access_token: body.access_token,
    refresh_token: body.refresh_token ?? seed,
    expires_at: Date.now() + (body.expires_in ?? 2592000) * 1000,
  });

  cachedToken = body.access_token;
  return cachedToken;
}

async function listDirWeb(name) {
  const token = await bdstoken();
  const dir = `${PAN_ROOT}/${name}`;

  const all = [];
  let start = 0;

  while (true) {
    const params = new URLSearchParams({
      dir,
      order: "name",
      start: String(start),
      limit: "1000",
      web: "1",
      clienttype: "0",
      bdstoken: token,
    });

    const res = await fetch(`${PAN_WEB}/api/list?${params}`, {
      headers: { Cookie: cookieHeader(), "User-Agent": UA },
    });
    const body = await res.json();

    if (body.errno !== 0) {
      throw new Error(`列目录失败：errno=${body.errno}，路径 ${dir}`);
    }

    const page = body.list ?? [];
    all.push(...page);
    if (page.length < 1000) break;
    start += 1000;
  }

  return all;
}

async function listDirOpen(name) {
  const token = await refreshToken();
  const dir = `${PAN_ROOT}/${name}`;

  const all = [];
  let start = 0;

  while (true) {
    const params = new URLSearchParams({
      method: "list",
      access_token: token,
      dir,
      start: String(start),
      limit: "1000",
    });

    const res = await fetch(`${FILE_API}?${params}`);
    const body = await res.json();

    if (body.errno !== 0) {
      throw new Error(`列目录失败：errno=${body.errno}，路径 ${dir}`);
    }

    const page = body.list ?? [];
    all.push(...page);
    if (page.length < 1000) break;
    start += 1000;
  }

  return all;
}

export async function listDir(name) {
  // 有登录态就走网页接口，省得管票据缓存；没有才退回开放平台
  return cookieHeader() ? listDirWeb(name) : listDirOpen(name);
}

function suffixOf(name) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot).toLowerCase() : "";
}

function isSkipped(name, isDir) {
  if (name.startsWith(".")) return true;
  if (isDir) return false;

  const lower = name.toLowerCase();
  if (SKIP_NAME.has(lower)) return true;
  if (SKIP_SUFFIX.some((suffix) => lower.endsWith(suffix))) return true;

  const extra = SKIP_EXT.map((suffix) => suffix.toLowerCase().replace(/^\./, ""));
  return extra.includes(suffixOf(name).slice(1));
}

export async function listEntries(name) {
  const items = await listDir(name);

  return items
    .filter((item) => !isSkipped(item.server_filename, item.isdir === 1))
    .map((item) => ({
      name: item.server_filename,
      kind: item.isdir === 1 ? "folder" : "file",
      size: item.isdir === 1 ? 0 : item.size,
      fsId: item.fs_id,
    }));
}

function makePwd() {
  // 去掉 l、1、o、0，这四个在手机上最容易看错
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 4; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestShare(fsId, pwd) {
  const token = await bdstoken();

  const res = await fetch(
    `${PAN_WEB}/share/pset?channel=chunlei&web=1&app_id=250528&bdstoken=${token}&clienttype=0`,
    {
      method: "POST",
      headers: {
        Cookie: cookieHeader(),
        "User-Agent": UA,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        fid_list: `[${fsId}]`,
        period: "0",
        pwd,
        schannel: "4",
        channel: "4",
      }),
    },
  );

  return res.json();
}

export async function createShare(fsId, pwd = makePwd()) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const data = await requestShare(fsId, pwd);

    if (data.errno === 0 && data.link) {
      return { link: data.link, pwd, shareId: data.link.split("/").pop() };
    }

    if (attempt === 3) {
      throw new Error(`建分享失败：fs_id=${fsId}，返回 ${JSON.stringify(data).slice(0, 200)}`);
    }

    await sleep(3000);
  }
}
