import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import containers from "./md-containers.mjs";
import codeBlocks from "./md-code.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const notesDir = path.join(repoRoot, "content", "notes");
const treasureDir = path.join(repoRoot, "content", "treasure");
const outputDir = path.join(repoRoot, "app", "web", "public", "content");
const healthFile = path.join(treasureDir, "health.json");

// 链接体检的结果由 Actions 每天写一次，构建时读进来贴到条目上
async function readHealth() {
  try {
    const raw = JSON.parse(await readFile(healthFile, "utf8"));
    return raw.links ?? {};
  } catch {
    // 还没跑过体检，谁都没验过，全部按有效算
    return {};
  }
}

// html: false 让原始 HTML 直接当文本输出，页面结构只能由约定的容器产生
const md = new MarkdownIt({ html: false, linkify: true });
md.use(containers);
md.use(codeBlocks);

// 表格外面套一层容器：窄屏能横向滚，圆角也才裁得住表头底色
md.renderer.rules.table_open = () => '<div class="md-table">\n<table>\n';
md.renderer.rules.table_close = () => "</table>\n</div>\n";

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

// 目录还没建的时候就当空树，不因为这个把构建拦下来
async function listDirs(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch (cause) {
    if (cause.code === "ENOENT") return [];
    throw cause;
  }
}

function requireField(file, data, key) {
  const value = data[key];
  if (value === undefined || value === null || value === "") {
    throw new Error(`${file} 缺少 front-matter 字段：${key}`);
  }
  return String(value);
}

// 标签写一个也不报错，统一成数组交给页面
function readTags(value) {
  if (!Array.isArray(value)) return [];
  return value.map((tag) => String(tag).trim()).filter(Boolean);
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
    summary: requireField(file, data, "summary"),
    updated: toDateText(data.updated),
    html: md.render(content)
  };
}

// 珍藏馆的条目不分卷章，只要几个头信息字段，正文有就渲染，没有就空着
async function renderResource(file) {
  const { data, content } = matter(await readFile(file, "utf8"));
  const kind = data.kind === "folder" ? "folder" : "file";

  return {
    title: requireField(file, data, "title"),
    // 摘要可以空着：卡片上少一行字，搜索那头由构建拼兜底文本
    summary: String(data.summary ?? "").trim(),
    kind,
    // 文件夹没有格式，文件按后缀给一个大写的；手写条目没写 format 时也补上
    format: kind === "folder" ? "" : String(data.format ?? "").trim() || guessFormat(data.src),
    size: kind === "folder" ? "" : String(data.size ?? "").trim(),
    panUrl: requireField(file, data, "panUrl"),
    panCode: requireField(file, data, "panCode"),
    tags: readTags(data.tags),
    updated: toDateText(data.updated),
    html: md.render(content)
  };
}

// 老条目可能没写 format，从 src 的后缀补一个
function guessFormat(src) {
  const name = String(src ?? "");
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toUpperCase() : "";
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

async function buildBook(projectId, bookDir, manifestFile, manifest, dirOrder) {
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
        path.join(outputDir, "notes", projectId, String(volume.order), `${chapter.order}.json`),
        payload
      );

      chapters.push({
        order: chapter.order,
        title: payload.title,
        summary: payload.summary,
        updated: payload.updated
      });

      docs.push({
        id: `${projectId}/${volume.order}/${chapter.order}`,
        scope: "notes",
        title: payload.title,
        summary: payload.summary,
        volume: volume.title,
        href: `/${projectId}/${volume.order}/${chapter.order}`,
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

  // 字段逐个取，manifest 里多写的键不会漏进产物；地址由 id 推出来，书搬家不用改任何地方
  const card = {
    id: projectId,
    name: requireField(manifestFile, manifest, "name"),
    summary: requireField(manifestFile, manifest, "summary"),
    tags: readTags(manifest.tags),
    // 状态就是 manifest 里那句中文，写空直接停，不替作者猜
    status: requireField(manifestFile, manifest, "status"),
    href: `/${projectId}`,
    chapters: total,
    updatedAt: newest
  };
  const book = { ...card, volumes };

  // 目录名带序号就以目录为准，没带就看 manifest，两处都没写就排到最后
  const order = dirOrder ?? manifest.order;
  if (order !== undefined) {
    card.order = order;
    book.order = order;
  }

  await writeJson(path.join(outputDir, "notes", projectId, "book.json"), book);

  // 一本书一个分片，文件名带 scope，书 id 和分类 id 撞了也不会互相覆盖
  await writeJson(path.join(outputDir, "search", `notes-${projectId}.json`), {
    id: projectId,
    name: manifest.name,
    scope: "notes",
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

  return { card, items };
}

// 每条线最多两条，剩下按日期排，免得一家的新内容把整列占满
function pickUpdates(entries, perGroup = 2, limit = 5) {
  const latest = new Map();
  // 先按日期倒序再挑，否则拿到的是「排在前面的两条」而不是「最新两条」
  const sorted = entries
    .filter((entry) => entry.date)
    .sort((left, right) => right.date.localeCompare(left.date));

  for (const entry of sorted) {
    const picked = latest.get(entry.project) ?? [];
    if (picked.length < perGroup) picked.push(entry);
    latest.set(entry.project, picked);
  }

  return [...latest.values()]
    .flat()
    .sort((left, right) => right.date.localeCompare(left.date))
    .slice(0, limit);
}

async function buildNotes() {
  const built = [];
  const takenIds = new Set();

  for (const dirName of await listDirs(notesDir)) {
    const bookDir = path.join(notesDir, dirName);
    const manifestFile = path.join(bookDir, "manifest.json");
    const manifest = JSON.parse(await readFile(manifestFile, "utf8"));

    // 地址只认 manifest 里的 id，目录名怎么改都不会让书搬家
    const id = requireField(manifestFile, manifest, "id");
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
      throw new Error(`书 id 不合法：${id}（${dirName}），只能用小写字母、数字和连字符`);
    }
    if (takenIds.has(id)) {
      throw new Error(`书 id 重复：${id}（${dirName}），换一个再来`);
    }
    takenIds.add(id);

    // 目录名前面的两位序号只用来排序，剥不出来就交给 manifest
    const dirOrder = SEGMENT.test(dirName) ? Number(SEGMENT.exec(dirName)[1]) : undefined;
    built.push(await buildBook(id, bookDir, manifestFile, manifest, dirOrder));
  }

  // 卡片顺序由 manifest 的 order 决定，数字小的在前；没写的排在最后
  const projects = built
    .map((item) => item.card)
    .sort((left, right) => (left.order ?? 99) - (right.order ?? 99));

  // 最近更新按书轮流取，规则见 pickUpdates
  const updates = pickUpdates(built.flatMap((entry) => entry.items));

  await writeJson(path.join(outputDir, "notes", "index.json"), {
    updatedAt: toDateText(new Date()),
    projects,
    updates
  });

  const sources = projects.map((item) => ({
    id: item.id,
    name: item.name,
    scope: "notes",
    count: item.chapters
  }));

  return { projects, sources };
}

async function buildTreasure() {
  const cards = [];
  const sources = [];
  const entries = [];
  const takenIds = new Set();
  const health = await readHealth();

  for (const dirName of await listDirs(treasureDir)) {
    const category = splitSegment(dirName);
    const categoryDir = path.join(treasureDir, dirName);
    const manifestFile = path.join(categoryDir, "manifest.json");
    const manifest = JSON.parse(await readFile(manifestFile, "utf8"));

    const id = requireField(manifestFile, manifest, "id");
    if (takenIds.has(id)) {
      throw new Error(`分类 id 重复：${id}（${dirName}），换一个再来`);
    }
    takenIds.add(id);

    const resources = [];
    const docs = [];
    const takenOrders = new Set();

    for (const fileName of (await readdir(categoryDir)).filter((name) => name.endsWith(".md")).sort()) {
      const resource = splitSegment(fileName.replace(/\.md$/, ""));

      if (takenOrders.has(resource.order)) {
        throw new Error(`${dirName} 里序号 ${resource.order} 重复：${fileName}`);
      }
      takenOrders.add(resource.order);

      const payload = await renderResource(path.join(categoryDir, fileName));

      // 体检表里没有记录就是没验过，按有效显示
      const linkStatus = health[`${id}/${resource.order}`]?.status === "dead" ? "dead" : "valid";
      payload.linkStatus = linkStatus;

      await writeJson(path.join(outputDir, "treasure", id, `${resource.order}.json`), payload);

      resources.push({
        order: resource.order,
        title: payload.title,
        summary: payload.summary,
        kind: payload.kind,
        format: payload.format,
        size: payload.size,
        tags: payload.tags,
        updated: payload.updated,
        panCode: payload.panCode,
        linkStatus
      });

      // 条目可以不写摘要：书名、格式、分类拼一句兜底文本，只进搜索，不写回文件
      const bodyText = toPlainText(payload.html);
      const summaryText =
        payload.summary ||
        [payload.title, payload.format, manifest.name, ...payload.tags].filter(Boolean).join(" · ");

      docs.push({
        id: `${id}/${resource.order}`,
        scope: "treasure",
        title: payload.title,
        summary: summaryText,
        href: `/treasure/${id}/${resource.order}`,
        text: bodyText || summaryText
      });

      entries.push({
        date: payload.updated,
        title: payload.title,
        project: manifest.name,
        href: `/treasure/${id}/${resource.order}`
      });
    }

    const updatedAt = resources
      .map((item) => item.updated)
      .filter(Boolean)
      .sort()
      .at(-1) ?? "";

    await writeJson(path.join(outputDir, "treasure", id, "list.json"), {
      id,
      name: manifest.name,
      summary: requireField(manifestFile, manifest, "summary"),
      tags: readTags(manifest.tags),
      status: requireField(manifestFile, manifest, "status"),
      order: category.order,
      count: resources.length,
      updatedAt,
      resources
    });

    await writeJson(path.join(outputDir, "search", `treasure-${id}.json`), {
      id,
      name: manifest.name,
      scope: "treasure",
      docs
    });

    cards.push({
      id,
      name: manifest.name,
      summary: requireField(manifestFile, manifest, "summary"),
      tags: readTags(manifest.tags),
      // 分类卡右上角那句状态，和书卡读的是同一个字段
      status: requireField(manifestFile, manifest, "status"),
      order: category.order,
      count: resources.length,
      updatedAt
    });

    sources.push({ id, name: manifest.name, scope: "treasure", count: resources.length });
  }

  cards.sort((left, right) => left.order - right.order);

  await writeJson(path.join(outputDir, "treasure", "index.json"), {
    updatedAt: toDateText(new Date()),
    categories: cards,
    updates: pickUpdates(entries)
  });

  return { cards, sources };
}

async function main() {
  // 每次从空白开始，改过名的单元不会留下上次的残骸
  await rm(outputDir, { recursive: true, force: true });

  const notes = await buildNotes();
  const treasure = await buildTreasure();

  await writeJson(path.join(outputDir, "search", "index.json"), {
    generatedAt: toDateText(new Date()),
    sources: [...notes.sources, ...treasure.sources]
  });

  const chapterCount = notes.projects.reduce((sum, project) => sum + project.chapters, 0);
  const resourceCount = treasure.cards.reduce((sum, card) => sum + card.count, 0);

  console.log(
    `内容构建完成：${notes.projects.length} 本书 ${chapterCount} 章，${treasure.cards.length} 个分类 ${resourceCount} 个条目`
  );
}

await main();
