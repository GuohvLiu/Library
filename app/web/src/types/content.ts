// 站点分两棵树：私家笔记是章书，珍藏馆是分类与资源
import type { LinkStatus } from "../constants/status";

export type Scope = "notes" | "treasure";

export interface ChapterMeta {
  order: number;
  title: string;
  summary: string;
  updated: string;
}

export interface Volume {
  order: number;
  title: string;
  chapters: ChapterMeta[];
}

export interface Book {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  status: string;
  href: string;
  chapters: number;
  updatedAt: string;
  volumes: Volume[];
}

export interface Chapter {
  title: string;
  summary: string;
  updated: string;
  html: string;
}

export interface ProjectCardData {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  status: string;
  href: string;
  chapters: number;
  updatedAt: string;
}

export interface UpdateItem {
  date: string;
  title: string;
  project: string;
  href: string;
}

export interface NotesIndex {
  updatedAt: string;
  projects: ProjectCardData[];
  updates: UpdateItem[];
}

// 分类卡只要够画一张卡片的字段，明细在 list.json 里
export interface CategoryCardData {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  status: string;
  order: number;
  count: number;
  updatedAt: string;
}

export interface ResourceItem {
  order: number;
  title: string;
  summary: string;
  kind: "file" | "folder";
  format: string;
  size: string;
  tags: string[];
  updated: string;
  panCode: string;
  linkStatus: LinkStatus;
}

export interface Category extends CategoryCardData {
  resources: ResourceItem[];
}

export interface TreasureIndex {
  updatedAt: string;
  categories: CategoryCardData[];
  updates: UpdateItem[];
}

export interface Resource {
  title: string;
  summary: string;
  kind: "file" | "folder";
  format: string;
  size: string;
  panUrl: string;
  panCode: string;
  tags: string[];
  updated: string;
  html: string;
  linkStatus: LinkStatus;
}

interface SearchDocBase {
  id: string;
  title: string;
  summary: string;
  href: string;
  // 书和分类本身也进索引，跟具体的章、条目区分开
  kind: "book" | "chapter";
}

export interface NotesSearchDoc extends SearchDocBase {
  scope: "notes";
  volume: string;
}

export interface TreasureSearchDoc extends SearchDocBase {
  scope: "treasure";
}

// 两棵树共用一个判分函数，差异只在这几个字段上，用联合类型摆明白
export type SearchDoc = NotesSearchDoc | TreasureSearchDoc;

export interface SearchShard {
  id: string;
  name: string;
  scope: Scope;
  docs: SearchDoc[];
}

export interface SearchCatalog {
  generatedAt: string;
  sources: { id: string; name: string; scope: Scope; count: number }[];
}

// 分片读回来之后把来源名并进去，判分和展示都只看这一个结构
export type SearchSource = SearchDoc & { group: string };

export type SearchHit = SearchSource & {
  snippet: string;
  score: number;
};
