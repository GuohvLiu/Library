import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { createShare, listEntries } from "./lib/pan.mjs";
import { SHARE_GAP } from "./pan.config.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const TREASURE = path.join(repoRoot, "content", "treasure");

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const only = args.find((arg) => !arg.startsWith("--"));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function readCategories() {
  const dirs = await fs.readdir(TREASURE, { withFileTypes: true });
  return dirs
    .filter((dir) => dir.isDirectory() && !dir.name.startsWith("."))
    .map((dir) => dir.name)
    .sort((a, b) => a.localeCompare(b, "zh"));
}

// 分类里已经有什么：src 认条目，最大的序号认下一个编号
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

async function syncCategory(category, today) {
  const items = await listEntries(category);
  const { known, max } = await readExisting(category);

  const fresh = items.filter((item) => !known.has(item.name));
  const names = new Set(items.map((item) => item.name));

  // md 在、网盘里没有：删了还是挪走了，只有你知道
  const gone = [...known.keys()].filter((src) => !names.has(src));

  // 名字还在，但类型或大小换了：md 保持原样，只提醒一句
  const moved = items.filter((item) => {
    const old = known.get(item.name);
    if (!old || old.kind !== item.kind) return Boolean(old);
    return item.kind === "file" && Boolean(old.size) && old.size !== formatSize(item.size);
  });

  const out = [
    `${category}`,
    `  新增 ${fresh.length}，已有 ${items.length - fresh.length}，待确认 ${gone.length}，变动 ${moved.length}`,
  ];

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

  for (const src of gone) out.push(`  待确认：${src}（md 在，网盘里没有这个名字）`);
  for (const item of moved) out.push(`  变动：${item.name}（网盘那边改了，md 没动）`);

  return out;
}


async function shareOne(category, name) {
  const items = await listEntries(category);
  const item = items.find((entry) => entry.name === name);

  if (!item) throw new Error(`网盘里没有：${category} / ${name}`);

  const share = await createShare(item.fsId);
  console.log([name, `  ${share.link}`, `  提取码 ${share.pwd}`].join("\n"));
}

async function main() {
  const shareAt = args.indexOf("--share");
  if (shareAt !== -1) {
    await shareOne(args[shareAt + 1], args[shareAt + 2]);
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const categories = only ? [only] : await readCategories();
  const out = [dry ? "模式：只看不写" : "模式：写入", ""];

  for (const category of categories) {
    out.push(...(await syncCategory(category, today)), "");
  }

  console.log(out.join("\n"));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});