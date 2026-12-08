# Guohv 的图书馆

两个书架：开放馆放自己写的书，珍藏馆分类整理值得留下的资料。全站纯静态、免登录，构建完就是一堆文件。

[![许可](https://img.shields.io/badge/%E4%BB%A3%E7%A0%81-MIT-3b5bdb?style=flat-square)](LICENSE)[![内容许可](https://img.shields.io/badge/%E5%86%85%E5%AE%B9-CC%20BY--NC--SA%204.0-3b5bdb?style=flat-square)](LICENSE-CONTENT.md)[![ci](https://img.shields.io/github/actions/workflow/status/GuohvLiu/Library/ci.yml?branch=main&label=ci&style=flat-square](https://github.com/GuohvLiu/Library/actions/workflows/ci.yml)[![Vue](https://img.shields.io/badge/Vue-3-42b883?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)[![Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com)

书稿是 Markdown，条目是带网盘地址的 MD，构建时全部编译成 JSON。运行时只有静态文件和一个兜底的 Worker——没有数据库，没有登录，也没有后台。

## 目录一览

- [界面预览](#界面预览)
- [快速开始](#快速开始)
- [站点概览](#站点概览)
- [两个书架](#两个书架)
- [工程骨架](#工程骨架)
- [内容规范](#内容规范)
- [配置约定](#配置约定)
- [常用命令](#常用命令)
- [链接体检](#链接体检)
- [部署上线](#部署上线)
- [项目状态](#项目状态)
- [许可声明](#许可声明)

## 界面预览

| 首页 · 开放馆 | 首页 · 珍藏馆 |
| --- | --- |
| ![首页](docs/images/home.png) | ![珍藏馆](docs/images/treasure.png) |
| **分类目录** | **资源详情** |
| ![分类目录](docs/images/category.png) | ![资源详情](docs/images/resource.png) |

章节页三栏：左侧章节树、中间正文、右侧本页目录，代码块带行号、行高亮与复制。

![章节页](docs/images/chapter.png)

## 快速开始

需要 Node.js 22 及以上，包管理器用 npm。

```bash
git clone https://github.com/GuohvLiu/Library.git
cd Library
npm install
npm run dev
```

打开 `http://localhost:5173`。`dev` 会先把 Markdown 编译成 JSON 再起 Vite，所以第一次启动要多等两秒。

三条需要注意的：

- 改完 `content/` 里的 `.md`，重跑一次 `npm run build:content`，或者直接重启 `npm run dev`；页面不会自己更新。
- 改完 `app/web/site.json`（站点名、主题色、外链这类）要重启 dev，它在构建时被读进 Vite 配置，热更新不重读。
- 其余前端代码改动都是热更新。

想看构建之后真正上线的那一份：

```bash
npm run build
npm run preview
```

想验证 `/api`、静态文件与 SPA 回退三者的真实顺序，另开一个终端跑 `npm run cf:dev`，它会把 Worker 和产物一起起在 8787，前端 dev 的 `/api` 请求也代理到这个端口。

改完要上线：

```bash
npx wrangler login   # 本机只需一次
npm run deploy
```

`deploy` 会先完整构建再部署，Worker 名 `library`，静态产物从 `app/web/dist` 出，域名走 `library.guohv.com`。域名绑定、Actions 权限、回滚办法在 [docs/部署说明.md](docs/部署说明.md)。

其余脚本——`typecheck`、`check:links`、单独重编内容——看下面的[常用命令](#常用命令)。

## 站点概览

- 前端 Vue 3 + Vue Router + Vite，样式手写 less，不引组件库。
- 后端只有一个 Hono Worker，负责 `/api/*` 与 SPA 回退，静态产物由 Cloudflare assets 直接出。
- 没有数据库。章节、资源列表、搜索索引都在构建期由 Markdown 编译成 JSON。
- 带 PWA：manifest 与 service worker 由构建生成，可离线读已看过的章节。
- 路由：`/`、`/<book>`、`/<book>/<vol>/<ch>`、`/treasure`、`/treasure/<cat>`、`/treasure/<cat>/<order>`，其余进 404。

## 两个书架

**开放馆**是本站主体，内容是 Markdown 书稿，两层目录（卷 → 章），一章一页，三栏阅读版式：左章节树、中正文、右本页目录，代码块带复制与行高亮，可运行示例用 `:::demo` 挂真实 Vue 组件。

**珍藏馆**只存书目与网盘地址，不存文件、不代理下载。分类带序号前缀，资源条目标出提取码与链接状态；状态由每日体检维护，失效的条目在详情页标题旁和列表里都会标出来。

两个页签共用同一套卡片外壳与 hero，数据来自两棵内容树：`content/open` 与 `content/treasure`。

## 工程骨架

```
library/
├── app/
│   ├── web/                  前端：Vue + Vite，产物进 dist
│   │   ├── site.json         站点身份唯一来源
│   │   ├── index.html        占位符版，构建时注入
│   │   ├── sw.template.js    service worker 模板
│   │   └── src/
│   │       ├── api/          读构建产物的请求层
│   │       ├── components/   卡片、面板、搜索、演示组件
│   │       ├── composables/  主题、搜索、滚动锁
│   │       ├── config/       site.ts、text.ts
│   │       ├── constants/    状态取值与显示名
│   │       ├── layouts/      默认布局
│   │       ├── pages/        六个页面
│   │       ├── router/       路由表
│   │       ├── styles/       token、基础样式、Markdown 排版
│   │       └── utils/        日期、meta、搜索打分
│   └── api-worker/           Hono Worker：/api 与 SPA 回退
├── content/
│   ├── open/                 书稿：manifest + 卷目录 + 章 md
│   └── treasure/             资源：分类 manifest + 资源 md + health.json
├── scripts/                  内容构建、Markdown 渲染、链接体检
├── docs/                     部署说明、设计取舍、设计样张、页面截图
├── assets/brand/             标识源文件与品牌展示页
└── package.json              根，只做编排
```

职责划得很死：`app/web` 只管浏览器里发生的事，`app/api-worker` 只管请求进来之后的事，根目录只负责把两者串成一次部署，本身不写业务代码。`content/` 只提供内容，不提供外观，外壳不认识任何一本具体的书。

`app/web/public/content/` 是生成物，每次构建前整目录重写，不进仓库。

## 内容规范

目录与服务端强校验的部分：

- 卷、章、分类一律 `NN-名字`，序号从 `01` 起（卷可用 `00` 当引子），格式不对构建直接失败。
- 卷名、章名、正文小标题统一四字；所有 `.md` 的标题同一规则，本文件主标题是唯一例外。
- 章头信息固定三行：`title` / `summary` / `updated`，前两个缺一个构建就停。
- 资源头信息：`title` / `summary` / `panUrl` / `panCode` / `tags` / `updated`，提取码不写进正文。
- 五个容器：`:::lead`、`:::compare`、`:::demo`、`:::quota`、`:::pit`，除此之外不接受自定义 HTML。

新增一本书、一个分类、一条资源的完整步骤写在 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 配置约定

界面上的文字、站点身份、状态名都不许写死在组件里：

| 位置 | 管什么 |
| --- | --- |
| `app/web/site.json` | 站点名、标识、描述、语言、主题色、主题存储键、外链、许可、sw 版本 |
| `app/web/src/config/site.ts` | 读上面那份 JSON，导出给代码用 |
| `app/web/src/config/text.ts` | 全部界面文案，带插值的写成函数 |
| `app/web/src/constants/status.ts` | 书目状态与链接状态的取值、显示名、色调 |
| `app/web/src/utils/date.ts` | 日期格式化，`updated` 的显示统一走这里 |
| `app/web/src/styles/tokens.css` | 设计 token：栅格宽度、圆角、主色、警示色 |

`site.json` 在构建时被 Vite 配置读走，注入到 `index.html`、`manifest.webmanifest`、`sw.js`，所以改站点名不用动这三处；改完要重启 `npm run dev`，热更新不会重读它。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm install` | 装依赖 |
| `npm run dev` | 编译内容后起 Vite，5173 |
| `npm run build:content` | Markdown 编译成 JSON |
| `npm run typecheck` | `vue-tsc --noEmit` |
| `npm run build` | 编译内容 + 构建前端 |
| `npm run preview` | 预览构建产物 |
| `npm run cf:dev` | 完整构建后起 Worker，8787，看真实的静态与回退顺序 |
| `npm run check:links` | 本地跑一遍网盘链接体检 |
| `npm run deploy` | 完整构建后部署到 Cloudflare |

## 链接体检

`scripts/check-links.mjs` 逐个访问资源里的网盘地址，只有 404、410 判失效；403、429、5xx、超时、证书问题记未知且不落盘——网盘对陌生 UA 返回 403 是常态，把它算成失效，整库会一夜变红。

失效结果写进 `content/treasure/health.json`，构建时注入为 `linkStatus`，列表与详情页据此渲染。`.github/workflows/check-links.yml` 每天北京时间 04:17 跑一次，失效集合有变化才提交，不会天天制造空提交。

## 部署上线

Worker 名 `library`，静态产物来自 `app/web/dist`，`/api/*` 先过 Worker，其余走 SPA 回退，自定义域 `library.guohv.com`。域名、权限、回滚、常见问题都写在 [docs/部署说明.md](docs/部署说明.md)。

为什么是这套架构、放弃了哪些方案，写在 [docs/设计取舍.md](docs/设计取舍.md)。

## 项目状态

框架已跑通，内容在补。开放馆现有两本：书写规范教程（五章）、Cloudflare 应用手册（三章）；珍藏馆四个分类共十二条，其中资源链接为占位地址，会按正式规范重录。

## 许可声明

代码 [MIT](LICENSE)，`content/` 下的文字与图片 [CC BY-NC-SA 4.0](LICENSE-CONTENT.md)。珍藏馆只收录地址与提取码，文件版权归各自权利人。