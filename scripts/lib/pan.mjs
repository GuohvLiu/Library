import { PAN_ROOT, SKIP_EXT } from "../pan.config.mjs";
// 收件规则：不合规的在入口挡掉，后面每一步都不用再想它
const SKIP_NAME = new Set([".ds_store", "thumbs.db", "desktop.ini"]);
const SKIP_SUFFIX = [".crdownload", ".part"];

const PAN_WEB = "https://pan.baidu.com";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

let cachedBdstoken = null;

function cookieHeader() {
  const bduss = process.env.BAIDU_BDUSS || process.env.BDUSS;
  const stoken = process.env.BAIDU_STOKEN || process.env.STOKEN;

  if (!bduss || !stoken) {
    throw new Error("缺 BDUSS 或 STOKEN：本机看 .env.local，线上看仓库 Secrets");
  }

  return `BDUSS=${bduss}; STOKEN=${stoken}`;
}

export async function bdstoken() {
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

export async function listDir(name) {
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

function makePwd() {
  // 去掉 l、1、o、0，这四个在手机上最容易看错
  const chars = "abcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 4; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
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

// 分享记录：链接末段是 shorturl，取消分享要的是另一串 shareId，得在这里换一次
export async function listShares() {
  const token = await bdstoken();
  const all = [];
  let page = 1;

  while (true) {
    const params = new URLSearchParams({
      channel: "chunlei",
      web: "1",
      app_id: "250528",
      bdstoken: token,
      clienttype: "0",
      page: String(page),
      num: "100",
    });

    const res = await fetch(`${PAN_WEB}/share/record?${params}`, {
      headers: { Cookie: cookieHeader(), "User-Agent": UA },
    });
    const body = await res.json();

    if (body.errno !== 0) {
      throw new Error(`读分享记录失败：errno=${body.errno}`);
    }

    const rows = body.list ?? [];
    all.push(
      ...rows.map((row) => ({
        shareId: row.shareId,
        shorturl: row.shorturl,
        path: row.typicalPath ?? "",
      })),
    );

    if (rows.length < 100) break;
    page += 1;
  }

  return all;
}

// 一批一批地删，接口一次能吃几十个；每批之间停一秒，别撞频控
export async function cancelShares(ids) {
  const token = await bdstoken();
  let done = 0;

  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);

    const res = await fetch(
      `${PAN_WEB}/share/cancel?channel=chunlei&web=1&app_id=250528&bdstoken=${token}&clienttype=0`,
      {
        method: "POST",
        headers: {
          Cookie: cookieHeader(),
          "User-Agent": UA,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ shareid_list: `[${batch.join(",")}]` }),
      },
    );
    const body = await res.json();

    if (body.errno !== 0) {
      throw new Error(`取消分享失败：errno=${body.errno}，停在第 ${i + 1} 条`);
    }

    done += batch.length;
    if (i + 50 < ids.length) await sleep(1000);
  }

  return done;
}