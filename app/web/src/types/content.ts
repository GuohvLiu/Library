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
