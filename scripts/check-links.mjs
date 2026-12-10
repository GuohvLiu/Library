import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const treasureDir = path.join(repoRoot, "content", "treasure");
const healthFile = path.join(treasureDir, "health.json");

// 网盘对没有浏览器标识的请求会直接拦，带上 UA 再问一次
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

// 每条之间留点间隔，连着打会被限速，反而全变成"验不了"
const GAP = 1500;
const TIMEOUT = 12000;

// 只有页面明确不存在才判失效；被拦、超时、5xx 都不算，宁可漏判也不冤枉一条好链接
const DEAD_CODES = new Set([404, 410]);

// 分享被取消之后，链接照常返回 200，只有正文变了，所以要读页面
const DEAD_WORDS = ["分享已取消", "链接不存在", "来晚了", "已失效"];
const READ_LIMIT = 20000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function toDateText(date) {
  return date.toISOString().slice(0, 10);
}

async function listDirs(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
}

// 文件名是 NN-标题，只取前面的序号
function orderOf(name) {
  return Number(name.split("-")[0]);
}

// 只读到够判断为止，不把整页读进来；读的过程中命中关键词就提前收
async function pageLooksDead(response) {
  const reader = response.body?.getReader();
  if (!reader) return false;

  const decoder = new TextDecoder();
  let text = "";

  try {
    while (text.length < READ_LIMIT) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      if (DEAD_WORDS.some((word) => text.includes(word))) return true;
    }
    return DEAD_WORDS.some((word) => text.includes(word));
  } finally {
    await reader.cancel().catch(() => {});
  }
}

async function checkOne(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent": UA,
        accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "accept-language": "zh-CN,zh;q=0.9"
      }
    });

    if (DEAD_CODES.has(response.status)) {
      return { status: "dead", code: response.status, reason: "状态码" };
    }

    // 被拦、限速、服务器出错都归到验不了，不写进结果
    if (!response.ok) {
      return { status: "unknown", code: response.status, reason: "非 2xx" };
    }

    if (await pageLooksDead(response)) {
      return { status: "dead", code: response.status, reason: "页面提示" };
    }

    return { status: "valid", code: response.status };
  } catch (cause) {
    // 超时、断网、证书问题都归到验不了，不写进结果
    return { status: "unknown", code: 0, reason: cause instanceof Error ? cause.message : "请求失败" };
  } finally {
    clearTimeout(timer);
  }
}

async function collect() {
  const items = [];

  for (const dirName of await listDirs(treasureDir)) {
    const categoryDir = path.join(treasureDir, dirName);
    const manifest = JSON.parse(await readFile(path.join(categoryDir, "manifest.json"), "utf8"));
    const files = (await readdir(categoryDir)).filter((name) => name.endsWith(".md")).sort();

    for (const fileName of files) {
      const order = orderOf(fileName.replace(/\.md$/, ""));
      const { data } = matter(await readFile(path.join(categoryDir, fileName), "utf8"));
      if (!data.panUrl) continue;

      items.push({ key: `${manifest.id}/${order}`, title: data.title ?? fileName, url: String(data.panUrl) });
    }
  }

  return items;
}

async function readHealth() {
  try {
    return JSON.parse(await readFile(healthFile, "utf8"));
  } catch {
    return { checkedAt: "", links: {} };
  }
}

async function main() {
  const items = await collect();
  const before = await readHealth();
  const links = {};

  console.log(`开始体检，共 ${items.length} 条链接`);

  for (const [index, item] of items.entries()) {
    if (index > 0) await sleep(GAP);

    const result = await checkOne(item.url);
    console.log(`  ${result.status.padEnd(7)} ${String(result.code).padEnd(4)} ${item.key}  ${item.title}`);

    // 只记失效的，其余靠"没有记录就是有效"兜住，文件不会天天变
    if (result.status === "dead") {
      links[item.key] = { status: "dead", code: result.code, checkedAt: toDateText(new Date()) };
    }
  }

  const same = JSON.stringify(Object.keys(links).sort()) === JSON.stringify(Object.keys(before.links ?? {}).sort());

  if (same) {
    console.log("没有新增失效链接，health.json 保持原样");
    return;
  }

  const payload = { checkedAt: toDateText(new Date()), links };
  await writeFile(healthFile, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`已写入 ${path.relative(repoRoot, healthFile)}：失效 ${Object.keys(links).length} 条`);

  // 有新结论就交个非零码，workflow 会据此把这次运行标红，好让 GitHub 发信
  if (Object.keys(links).length > 0) {
    console.log("本轮判出新死链，按约定让这次运行失败，提醒一句");
    process.exitCode = 2;
  }
}

main().catch((cause) => {
  console.error("体检没跑完：", cause);
  process.exitCode = 1;
});