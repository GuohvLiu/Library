import type { Book, Chapter, SiteIndex } from "../types/content";

async function readJson<T>(path: string): Promise<T> {
  const response = await fetch(`/content/${path}`);
  if (!response.ok) {
    throw new Error(`读不到 /content/${path}（${response.status}）`);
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