import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { cancelShares, createShare, listEntries, listShares } from "./lib/pan.mjs";
import { PAN_ROOT, SHARE_GAP } from "./pan.config.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const TREASURE = path.join(repoRoot, "content", "treasure");
const HEALTH = path.join(TREASURE, "health.json");

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const reset = args.includes("--reset");
const only = args.find((arg) => !arg.startsWith("--"));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function readCategories() {
  const dirs = await fs.readdir(TREASURE, { withFileTypes: true });
  return dirs
    .filter((dir) => dir.isDirectory() && !dir.name.startsWith("."))
    .map((dir) => dir.name)
    .sort((a, b) => a.localeCompare(b, "zh"));
}

// 分类里已经有什么：src 认条目，最大的序号认下一个编号，顺带记下旧账
async function readExisting(category) {
  const dir = path.join(TREASURE, category);
  const files = (await fs.readdir(dir)).filter((name) => name.endsWith(".md"));

  const known = new Map();
  let max = 0;

  for (const file of files) {
    const { data } = matter(await fs.readFile(path.join(dir, file), "utf8"));
    if (data.src) {
      known.set(String(data.src), {
        file,
        kind: String(data.kind ?? "file"),
        size: String(data.size ?? ""),
      });
    }
    max = Math.max(max, Number(file.slice(0, 2)) || 0);
  }

  return { known, max };
}

function titleOf(item) {
  const base = item.kind === "folder" ? item.name : item.name.replace(/\.[^.]+$/, "");
  // 网盘里常有人自己排 01-、02-，站上编号由站点另排，别让两套号打架
  return base.replace(/^\d{2}-/, "").trim();
}

// 文件名里不能出现这九个字符，网盘里偏偏可以有
function safeName(name) {
  return name.replace(/[\\/:*?"<>|]/g, "-").trim();
}

function formatSize(bytes) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = Number(bytes) || 0;
  let unit = 0;

  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }

  return `${unit === 0 ? value : value.toFixed(1)} ${units[unit]}`;
}

function entryText(item, share, today) {
  const lines = [
    "---",
    `title: ${titleOf(item)}`,
    `src: ${item.name}`,
    `kind: ${item.kind}`,
  ];

  if (item.kind === "file") {
    const dot = item.name.lastIndexOf(".");
    lines.push(`format: ${dot > 0 ? item.name.slice(dot + 1).toUpperCase() : "FILE"}`);
    lines.push(`size: ${formatSize(item.size)}`);
  }

  lines.push(
    `panUrl: ${share.link}`,
    `panCode: ${share.pwd}`,
    `updated: ${today}`,
    "---",
    "",
  );

  return lines.join("\n");
}

async function categoryId(category) {
  const raw = await fs.readFile(path.join(TREASURE, category, "manifest.json"), "utf8");
  return JSON.parse(raw).id;
}

async function readHealth() {
  try {
    return JSON.parse(await fs.readFile(HEALTH, "utf8"));
  } catch {
    return { checkedAt: "", links: {} };
  }
}

// 条目没了，health.json 里那条记录也得跟着走，否则下轮体检会对着空气重查
async function dropLinks(keys) {
  if (dry || !keys.length) return 0;

  const health = await readHealth();
  let dropped = 0;

  for (const key of keys) {
    if (health.links[key]) {
      delete health.links[key];
      dropped += 1;
    }
  }

  if (dropped) await fs.writeFile(HEALTH, `${JSON.stringify(health, null, 2)}\n`, "utf8");
  return dropped;
}

async function syncCategory(category, items, today) {
  const { known, max } = await readExisting(category);

  const fresh = items.filter((item) => !known.has(item.name));
  const names = new Set(items.map((item) => item.name));

  // 网盘里没有了，md 也删掉：网盘是唯一真源，不留「待确认」这一步
  const gone = [...known.keys()].filter((src) => !names.has(src));

  // 名字还在，但类型或大小换了：md 保持原样，只提醒一句
  const moved = items.filter((item) => {
    const old = known.get(item.name);
    if (!old || old.kind !== item.kind) return Boolean(old);
    return item.kind === "file" && Boolean(old.size) && old.size !== formatSize(item.size);
  });

  const out = [
    `${category}`,
    `  新增 ${fresh.length}，已有 ${items.length - fresh.length}，删除 ${gone.length}，变动 ${moved.length}`,
  ];

  const id = await categoryId(category);
  const deadKeys = gone.map((src) => `${id}/${known.get(src).file.slice(0, 2)}`);

  for (const src of gone) {
    const { file } = known.get(src);

    if (dry) {
      out.push(`  将删除 ${file}`);
      continue;
    }

    await fs.rm(path.join(TREASURE, category, file));
    out.push(`  删除 ${file}`);
  }

  const dropped = await dropLinks(deadKeys);
  if (dropped) out.push(`  health.json 同步移除 ${dropped} 条`);

  let seq = max;

  for (const item of fresh) {
    seq += 1;
    const file = `${String(seq).padStart(2, "0")}-${safeName(titleOf(item))}.md`;

    if (dry) {
      out.push(`  ${file}`);
      continue;
    }

    const share = await createShare(item.fsId);
    await fs.writeFile(path.join(TREASURE, category, file), entryText(item, share, today), "utf8");
    out.push(`  ${file}  ${share.link}`);

    // 中间隔一下，连着建十几条容易被拦
    if (seq < max + fresh.length) await sleep(SHARE_GAP);
  }

  for (const item of moved) out.push(`  变动：${item.name}（网盘那边改了，md 没动）`);

  return out;
}

// 重置：这个目录下的分享一条不留，目录之外的不碰
// 目录外的分享可能是自己用的、发给别人的，跟站点没关系
const PAN_PREFIX = PAN_ROOT.replace(/\/+$/, "");

function belongsHere(pathname) {
  if (!pathname) return false;
  return pathname === PAN_PREFIX || pathname.startsWith(`${PAN_PREFIX}/`);
}

async function resetAll(categories, today) {
  const out = ["重置：取消这个目录下的分享、清空条目，按网盘现状重来", ""];

  const files = [];

  for (const category of categories) {
    const dir = path.join(TREASURE, category);
    const names = (await fs.readdir(dir)).filter((name) => name.endsWith(".md"));
    for (const name of names) files.push(path.join(dir, name));
  }

  const shares = await listShares();
  const mine = shares.filter((row) => belongsHere(row.path));
  const others = shares.length - mine.length;

  if (dry) {
    out.push(`将取消 ${mine.length} 条分享（${PAN_PREFIX} 下的全部），删除 ${files.length} 个条目文件`);
  } else {
    const canceled = await cancelShares(mine.map((row) => row.shareId));
    out.push(`取消分享 ${canceled} 条`);

    for (const file of files) await fs.rm(file);
    out.push(`删除条目 ${files.length} 个`);

    await fs.writeFile(
      HEALTH,
      `${JSON.stringify({ checkedAt: today, links: {} }, null, 2)}\n`,
      "utf8",
    );
    out.push("health.json 已清空");
  }

  if (others > 0) out.push(`另有 ${others} 条分享不在 ${PAN_PREFIX} 下，没动`);

  out.push("");
  return out;
}

async function shareOne(category, name) {
  const items = await listEntries(category);
  const item = items.find((entry) => entry.name === name);

  if (!item) throw new Error(`网盘里没有：${category} / ${name}`);

  const share = await createShare(item.fsId);
  console.log([name, `  ${share.link}`, `  提取码 ${share.pwd}`].join("\n"));
}

// 每个目录都先看一遍，判断要不要动手靠的是总数，不是单看某一个
async function scanAll(categories) {
  const scanned = new Map();

  for (const category of categories) scanned.set(category, await listEntries(category));

  return scanned;
}

async function localTotal(categories) {
  let total = 0;

  for (const category of categories) total += (await readExisting(category)).known.size;

  return total;
}

async function main() {
  const shareAt = args.indexOf("--share");
  if (shareAt !== -1) {
    await shareOne(args[shareAt + 1], args[shareAt + 2]);
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const all = await readCategories();
  const categories = only ? [only] : all;
  const out = [];

  if (reset) out.push(...(await resetAll(categories, today)));

  const scanned = await scanAll(all);
  const listed = [...scanned.values()].reduce((sum, items) => sum + items.length, 0);
  const local = await localTotal(all);

  // 一个目录都列不出来、本地却还留着条目，才像是接口抽风或路径挪了
  // 只要有一个目录能列出东西，说明接口和路径都通，空的那几个就是真删了，照常同步
  if (!reset && !listed && local) {
    out.push(dry ? "模式：只看不写" : "模式：写入", "");
    out.push(`${all.length} 个目录一条都没列出来，按异常处理，本地一条没动`);
    console.log(out.join("\n"));
    return;
  }

  out.push(dry ? "模式：只看不写" : "模式：写入", "");

  for (const category of categories) {
    out.push(...(await syncCategory(category, scanned.get(category) ?? [], today)), "");
  }

  console.log(out.join("\n"));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});