export type ProjectStatus = "writing" | "done" | "planned";

export interface Project {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  status: ProjectStatus;
  chapters: number;
  updatedAt: string;
  href: string;
}

export interface Update {
  date: string;
  title: string;
  project: string;
}

export const projects: Project[] = [
  {
    id: "cloud-shelf",
    name: "CloudShelf",
    summary:
      "把 Cloudflare 的运行时、数据库、对象存储连着文档一起做一遍：从域名挂载到路由、查询、文件上传，每一步都能在线上点开看。",
    tags: ["Hono", "D1", "R2", "Workers"],
    status: "writing",
    chapters: 44,
    updatedAt: "今天",
    href: "/cloud-shelf"
  }
];

export const updates: Update[] = [
  { date: "12.07", title: "域名挂载，接口跑通", project: "CloudShelf" },
  { date: "12.07", title: "路由骨架与页壳搭起", project: "CloudShelf" },
  { date: "12.07", title: "标识与图标定稿", project: "library" }
];
