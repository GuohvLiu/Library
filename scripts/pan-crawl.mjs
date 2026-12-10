import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { createShare, listEntries } from "./lib/pan.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const TREASURE = path.join(repoRoot, "content", "treasure");

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const only = args.find((arg) => !arg.startsWith("--"));
const shareAt = args.indexOf("--share");

async function readCategories() {
  const dirs = await fs.readdir(TREASURE, { withFileTypes: true });
  return dirs
    .filter((dir) => dir.isDirectory() && !dir.name.startsWith("."))
    .map((dir) => dir.name)
    .sort((a, b) => a.localeCompare(b, "zh"));
}

async function readWritten(dirName) {
  const dir = path.join(TREASURE, dirName);
  const files = await fs.readdir(dir).catch(() => []);
  const out = { entries: [], missing: 0 };

  for (const file of files) {
    if (!file.endsWith(".md")) continue;
    const { data } = matter(await fs.readFile(path.join(dir, file), "utf8"));
    if (!data.src) {
      out.missing += 1;
      continue;
    }
    out.entries.push({ src: data.src, file });
  }

  return out;
}

function line(label, items) {
  const tail = items.length ? `：${items.join("、")}` : "";
  return `  ${label} ${items.length}${tail}`;
}

async function report() {
  const names = only ? [only] : await readCategories();
  const total = { added: 0, same: 0, gone: 0 };

  console.log(`模式：${dry ? "只看不写" : "写文件"}`);

  for (const dirName of names) {
    const remote = await listEntries(dirName);
    const written = await readWritten(dirName);
    const writtenSet = new Set(written.entries.map((item) => item.src));

    const added = remote.filter((item) => !writtenSet.has(item.name));
    const same = remote.filter((item) => writtenSet.has(item.name));
    const gone = written.entries.filter(
      (item) => !remote.some((entry) => entry.name === item.src),
    );

    total.added += added.length;
    total.same += same.length;
    total.gone += gone.length;

    console.log(`\n${dirName}`);
    const addedNames = added.map((item) =>
      item.kind === "folder" ? `${item.name}（文件夹）` : item.name,
    );
    console.log(line("新增", addedNames));
    console.log(line("已有", same.map((item) => item.name)));
    console.log(line("待确认", gone.map((item) => item.src)));

    if (written.missing) {
      console.log(`  另有 ${written.missing} 条 md 没写 src，没参与比对`);
    }
  }

  console.log(`\n合计：新增 ${total.added}，已有 ${total.same}，待确认 ${total.gone}`);
}

async function shareOne(dirName, fileName) {
  const items = await listEntries(dirName);
  const target = items.find((item) => item.name === fileName);

  if (!target) {
    throw new Error(`网盘里没有「${fileName}」，名字要含后缀，和网页上一致`);
  }

  const share = await createShare(target.fsId);
  console.log(`${target.name}\n  ${share.link}\n  提取码 ${share.pwd}`);
}

if (shareAt !== -1) {
  await shareOne(args[shareAt + 1], args[shareAt + 2]);
} else {
  await report();
}