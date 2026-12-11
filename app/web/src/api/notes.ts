import type { Book, Chapter, NotesIndex, SearchShard } from "../types/content";
import { once, readJson } from "./request";

export const loadNotesIndex = () =>
  once("notes:index", () => readJson<NotesIndex>("notes/index.json"));

export const loadBook = (id: string) =>
  once(`notes:book:${id}`, () => readJson<Book>(`notes/${id}/book.json`));

export const loadChapter = (id: string, volume: string, chapter: string) =>
  once(`notes:chapter:${id}/${volume}/${chapter}`, () =>
    readJson<Chapter>(`notes/${id}/${volume}/${chapter}.json`),
  );

// 先看书单里有没有这本，再决定去取书；不然不存在的路径会一头撞进兜底的 index.html
export async function hasProject(id: string): Promise<boolean> {
  const index = await loadNotesIndex();
  return index.projects.some((item) => item.id === id);
}

// 搜索分片按 scope 分开存，私家笔记的走这个口
export const loadNotesShard = (id: string) =>
  once(`search:notes:${id}`, () =>
    readJson<SearchShard>(`search/notes-${id}.json`),
  );