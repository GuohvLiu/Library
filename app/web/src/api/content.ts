import type { Book, Chapter, SearchCatalog, SearchShard, SearchSource, SiteIndex } from "../types/content";

async function readJson<T>(path: string): Promise<T> {
  const response = await fetch(`/content/${path}`);
  if (!response.ok) {
    throw new Error(`读不到 /content/${path}（${response.status}）`);
  }

  // 产物没生成时，开发服务器会把 index.html 当成功返回，这里提前拦住，别让它崩在 JSON.parse
  const type = response.headers.get("content-type") ?? "";
  if (type.includes("text/html")) {
    throw new Error(`/content/${path} 返回的是首页而不是数据（这份文件不存在，或者还没跑过 npm run build:content）`);
  }

  return response.json() as Promise<T>;
}

// 同一份 json 在路由之间会被反复取用，命中一次就留着，失败不留在表里
const cache = new Map<string, Promise<unknown>>();

function once<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = cache.get(key) as Promise<T> | undefined;
  if (hit) return hit;

  const task = loader().catch((cause) => {
    cache.delete(key);
    throw cause;
  });

  cache.set(key, task);
  return task;
}

export const loadIndex = () => once("index", () => readJson<SiteIndex>("index.json"));

export const loadBook = (id: string) => once(`book:${id}`, () => readJson<Book>(`${id}/book.json`));

export const loadChapter = (id: string, volume: string, chapter: string) =>
  once(`chapter:${id}/${volume}/${chapter}`, () =>
    readJson<Chapter>(`${id}/${volume}/${chapter}.json`)
  );

// 先看书单里有没有这本，再决定去取书；不然不存在的路径会一头撞进兜底的 index.html
export async function hasProject(id: string): Promise<boolean> {
  const index = await loadIndex();
  return index.projects.some((item) => item.id === id);
}

const loadSearchCatalog = () => once("search:catalog", () => readJson<SearchCatalog>("search/index.json"));

const loadSearchShard = (id: string) => once(`search:${id}`, () => readJson<SearchShard>(`search/${id}.json`));

// 检索要跨书比对，所以先把所有分片并成一份；分片本身是缓存的，反复打开不会再请求
export async function loadSearchSources(): Promise<SearchSource[]> {
  const catalog = await loadSearchCatalog();
  const shards = await Promise.all(catalog.books.map((book) => loadSearchShard(book.id)));

  return shards.flatMap((shard) => shard.docs.map((doc) => ({ ...doc, book: shard.name })));
}