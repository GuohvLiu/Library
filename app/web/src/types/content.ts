export interface ChapterMeta {
  order: number;
  title: string;
  level: string;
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
  level: string;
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

export interface SiteIndex {
  updatedAt: string;
  projects: ProjectCardData[];
  updates: UpdateItem[];
}

export interface SearchDoc {
  id: string;
  title: string;
  level: string;
  summary: string;
  volume: string;
  text: string;
}

// 一本书一份分片，书名放在分片上，不必每章重复
export interface SearchShard {
  id: string;
  name: string;
  docs: SearchDoc[];
}

export interface SearchCatalog {
  generatedAt: string;
  books: { id: string; name: string; chapters: number }[];
}

// 分片读回来之后把书名并进去，判分和展示都只看这一个结构
export interface SearchSource extends SearchDoc {
  book: string;
}

export interface SearchHit extends SearchSource {
  href: string;
  snippet: string;
  score: number;
}
