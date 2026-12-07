import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const contentDir = path.join(repoRoot, "content");
const outputDir = path.join(repoRoot, "app", "web", "public", "content");

// html: false 让原始 HTML 直接当文本输出，页面结构只能由约定的容器产生
const md = new MarkdownIt({ html: false, linkify: true });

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

async function buildBook(projectId, bookDir, manifest) {
  const volumeNames = (await readdir(bookDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const volumes = [];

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
    }

    if (chapters.length === 0) continue;

    volumes.push({ order: volume.order, title: volume.title, chapters });
  }

  const total = volumes.reduce((sum, volume) => sum + volume.chapters.length, 0);
  const book = { ...manifest, chapters: total, volumes };

  await writeJson(path.join(outputDir, projectId, "book.json"), book);

  return { ...manifest, chapters: total };
}

async function main() {
  const projectIds = (await readdir(contentDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  const projects = [];

  for (const projectId of projectIds) {
    const bookDir = path.join(contentDir, projectId);
    const manifest = JSON.parse(await readFile(path.join(bookDir, "manifest.json"), "utf8"));
    projects.push(await buildBook(projectId, bookDir, manifest));
  }

  await writeJson(path.join(outputDir, "index.json"), {
    updatedAt: toDateText(new Date()),
    projects
  });

  const chapterCount = projects.reduce((sum, project) => sum + project.chapters, 0);

  console.log(`内容构建完成：${projects.length} 个项目，${chapterCount} 章`);
}

await main();