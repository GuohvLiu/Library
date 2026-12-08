import type { Book, Chapter, OpenIndex, SearchShard } from "../types/content";
import { once, readJson } from "./request";

export const loadOpenIndex = () => once("open:index", () => readJson<OpenIndex>("open/index.json"));

export const loadBook = (id: string) => once(`open:book:${id}`, () => readJson<Book>(`open/${id}/book.json`));

export const loadChapter = (id: string, volume: string, chapter: string) =>
  once(`open:chapter:${id}/${volume}/${chapter}`, () => readJson<Chapter>(`open/${id}/${volume}/${chapter}.json`));

// 先看书单里有没有这本，再决定去取书；不然不存在的路径会一头撞进兜底的 index.html
export async function hasProject(id: string): Promise<boolean> {
  const index = await loadOpenIndex();
  return index.projects.some((item) => item.id === id);
}

// 搜索分片按 scope 分开存，开放馆的走这个口
export const loadOpenShard = (id: string) =>
  once(`search:open:${id}`, () => readJson<SearchShard>(`search/open-${id}.json`));
