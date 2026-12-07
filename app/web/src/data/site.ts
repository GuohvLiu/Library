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

export interface Meter {
  label: string;
  value: string;
  total: string;
  percent: number;
}

export interface Usage {
  updatedAt: string;
  meters: Meter[];
  requests: { date: string; value: number }[];
}

export const usage: Usage = {
  updatedAt: "12.07 06:00",
  meters: [
    { label: "Workers 请求", value: "12,480", total: "/ 100,000", percent: 12.5 },
    { label: "D1 行读", value: "82,340", total: "/ 5,000,000", percent: 1.6 },
    { label: "D1 行写", value: "1,240", total: "/ 100,000", percent: 1.2 },
    { label: "R2 存储", value: "0.42 GB", total: "/ 10 GB", percent: 4.2 }
  ],
  requests: [
    { date: "12.01", value: 7420 },
    { date: "12.02", value: 8110 },
    { date: "12.03", value: 9860 },
    { date: "12.04", value: 9030 },
    { date: "12.05", value: 11240 },
    { date: "12.06", value: 11890 },
    { date: "12.07", value: 12480 }
  ]
};
