import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import containers, { CONTAINERS } from "./md-containers.mjs";
import codeBlocks from "./md-code.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const contentDir = path.join(repoRoot, "content");
const outputDir = path.join(repoRoot, "app", "web", "public", "content");

// html: false 让原始 HTML 直接当文本输出，页面结构只能由约定的容器产生
const md = new MarkdownIt({ html: false, linkify: true });
md.use(containers);
md.use(codeBlocks);

const SEGMENT = /^(\d{2})-(.+)$/;

function splitSegment(name) {
  const hit = SEGMENT.exec(name);
  if (!hit) {
    throw new Error(`命名不合规：${name}，应为「01-标题」`);
  }
  return { order: Number(hit[1]), title: hit[2] };
}

async function writeJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function requireField(file, data, key) {
  const value = data[key];
  if (value === undefined || value === null || value === "") {
    throw new Error(`${file} 缺少 front-matter 字段：${key}`);
  }
  return String(value);
}

// front-matter 里的日期会被 yaml 解析成 Date，直接转字符串会变成 "Mon Dec 07"
function toDateText(value) {
  if (value instanceof Date) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  }
  return value ? String(value).slice(0, 10) : "";
}

async function renderChapter(file) {
  const { data, content } = matter(await readFile(file, "utf8"));

  return {
    title: requireField(file, data, "title"),
    level: requireField(file, data, "level"),
    summary: requireField(file, data, "summary"),
    updated: toDateText(data.updated),
    html: md.render(content)
  };
}

// 索引里只留纯文本，标签、样式、代码高亮标记都不进搜索库
function toPlainText(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

async function buildBook(projectId, bookDir, manifest) {
  const volumeNames = (await readdir(bookDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const volumes = [];
  const docs = [];

  for (const volumeName of volumeNames) {
    const volumePath = path.join(bookDir, volumeName);
    const volume = splitSegment(volumeName);

    const chapterFiles = (await readdir(volumePath))
      .filter((name) => name.endsWith(".md"))
      .sort();

    const chapters = [];

    for (const fileName of chapterFiles) {
      const chapter = splitSegment(fileName.replace(/\.md$/, ""));
      const payload = await renderChapter(path.join(volumePath, fileName));

      await writeJson(
        path.join(outputDir, projectId, String(volume.order), `${chapter.order}.json`),
        payload
      );

      chapters.push({
        order: chapter.order,
        title: payload.title,
        level: payload.level,
        summary: payload.summary,
        updated: payload.updated
      });

      docs.push({
        id: `${projectId}/${volume.order}/${chapter.order}`,
        title: payload.title,
        level: payload.level,
        summary: payload.summary,
        volume: volume.title,
        text: toPlainText(payload.html)
      });
    }

    if (chapters.length === 0) continue;

    volumes.push({ order: volume.order, title: volume.title, chapters });
  }

  const total = volumes.reduce((sum, volume) => sum + volume.chapters.length, 0);
  const newest = volumes
    .flatMap((volume) => volume.chapters.map((chapter) => chapter.updated))
    .filter(Boolean)
    .sort()
    .at(-1) ?? "";

  const book = { ...manifest, chapters: total, updatedAt: newest, volumes };

  await writeJson(path.join(outputDir, projectId, "book.json"), book);

  // 一本文档一个分片，搜的时候按需取，不用一次把所有书都拖下来
  await writeJson(path.join(outputDir, "search", `${projectId}.json`), {
    id: projectId,
    name: manifest.name,
    docs
  });

  const items = volumes.flatMap((volume) =>
    volume.chapters.map((chapter) => ({
      date: chapter.updated,
      title: chapter.title,
      project: manifest.name,
      href: `/${projectId}/${volume.order}/${chapter.order}`
    }))
  );

  return { card: { ...manifest, chapters: total, updatedAt: newest }, items };
}

async function main() {
  const projectIds = (await readdir(contentDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const built = [];

  for (const projectId of projectIds) {
    const bookDir = path.join(contentDir, projectId);
    const manifest = JSON.parse(await readFile(path.join(bookDir, "manifest.json"), "utf8"));
    built.push(await buildBook(projectId, bookDir, manifest));
  }

  // 卡片顺序由 manifest 的 order 决定，数字小的在前；没写的排在最后
  const projects = built
    .map((item) => item.card)
    .sort((left, right) => (left.order ?? 99) - (right.order ?? 99));

  // 最近更新按书轮流取，每本最多两条，免得一本书的新章节把整列占满
  const latest = new Map();
  for (const item of built.flatMap((entry) => entry.items)) {
    if (!item.date) continue;
    const picked = latest.get(item.project) ?? [];
    if (picked.length < 2) picked.push(item);
    latest.set(item.project, picked);
  }

  const updates = [...latest.values()]
    .flat()
    .sort((left, right) => right.date.localeCompare(left.date))
    .slice(0, 5);

  await writeJson(path.join(outputDir, "index.json"), {
    updatedAt: toDateText(new Date()),
    containers: CONTAINERS,
    projects,
    updates
  });

  await writeJson(path.join(outputDir, "search", "index.json"), {
    generatedAt: toDateText(new Date()),
    books: projects.map((item) => ({ id: item.id, name: item.name, chapters: item.chapters }))
  });

  const chapterCount = projects.reduce((sum, project) => sum + project.chapters, 0);

  console.log(`内容构建完成：${projects.length} 个单元，${chapterCount} 章`);
}

await main();