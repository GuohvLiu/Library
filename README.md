# Guohv 的图书馆

书架分馆：私家笔记放自己写的书，珍藏馆分类整理值得留下的资料。全站纯静态、免登录，构建完就是一堆文件。

[![许可](https://img.shields.io/badge/%E4%BB%A3%E7%A0%81-MIT-3b5bdb?style=flat-square)](LICENSE)[![内容许可](https://img.shields.io/badge/%E5%86%85%E5%AE%B9-CC%20BY--NC--SA%204.0-3b5bdb?style=flat-square)](LICENSE-CONTENT.md)[![ci](https://img.shields.io/github/actions/workflow/status/GuohvLiu/library/ci.yml?branch=main&label=ci&style=flat-square)](https://github.com/GuohvLiu/library/actions/workflows/ci.yml)[![Vue](https://img.shields.io/badge/Vue-3-42b883?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org)[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)[![Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white) ](https://workers.cloudflare.com)

私家笔记是 Markdown 写的书，珍藏馆是带网盘地址的条目，构建时全部编译成 JSON。运行时只有静态文件和一个兜底的 Worker——没有数据库，没有登录，也没有后台。

## 目录一览

- [界面预览](#界面预览)
- [快速开始](#快速开始)
- [站点概览](#站点概览)
- [书架分馆](#书架分馆)
- [工程骨架](#工程骨架)
- [内容规范](#内容规范)
- [配置约定](#配置约定)
- [常用命令](#常用命令)
- [链接体检](#链接体检)
- [部署上线](#部署上线)
- [项目状态](#项目状态)
- [许可声明](#许可声明)

## 界面预览

| 首页 · 私家笔记                       | 首页 · 珍藏馆                         |
| ------------------------------------- | ------------------------------------- |
| ![首页](manual/images/home.png)         | ![珍藏馆](manual/images/treasure.png)   |
| **分类目录**                            | **条目详情**                            |
| ![分类目录](manual/images/category.png) | ![条目详情](manual/images/resource.png) |

章页三栏：左侧目录、中间正文、右侧本页目录，代码块带行号、行高亮与复制。

![章页](manual/images/chapter.png)

## 快速开始

需要 Node.js 22 及以上，包管理器用 npm。

```bash
git clone https://github.com/GuohvLiu/library.git
cd Library
npm install
npm run dev
```

打开 `http://localhost:5173`。`dev` 会先把 Markdown 编译成 JSON 再起 Vite，所以第一次启动要多等两秒。

三件事需要注意：

- 改完 `content/` 里的 `.md`，重跑一次 `npm run build:content`，或者直接重启 `npm run dev`；页面不会自己更新。
- 改完 `app/web/site.json`（站点名、主题色、友链这类）要重启 dev，它在构建时被读进 Vite 配置，热更新不重读。
- 其余前端代码改动都是热更新。

想确认构建出来的产物：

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

`deploy` 会先完整构建再部署，Worker 名 `library`，静态产物从 `app/web/dist` 出，域名走 `library.guohv.com`。域名绑定、Actions 权限、回滚办法在 [manual/部署说明.md](manual/部署说明.md)。

其余脚本——`typecheck`、`check:links`、单独重编内容——看下面的[常用命令](#常用命令)。

## 站点概览

- 前端 Vue 3 + Vue Router + Vite，样式手写 less，不引组件库。
- 后端只有一个 Hono Worker，负责 `/api/*` 与 SPA 回退，静态产物由 Cloudflare assets 直接出。
- 没有数据库。章、条目列表、搜索索引都在构建期由 Markdown 编译成 JSON。
- 带 PWA：manifest 与 service worker 由构建生成，可离线读已看过的章。
- 路由：`/`、`/<book>`、`/<book>/<vol>/<ch>`、`/treasure`、`/treasure/<cat>`、`/treasure/<cat>/<order>`，其余进 404。

## 书架分馆

**私家笔记**是本站主体，内容是 Markdown 写的书，两层目录（卷 → 章），一章一页，三栏阅读版式：左侧目录、中间正文、右本页目录，代码块带复制与行高亮，可运行示例用 `:::demo` 挂真实 Vue 组件。

**珍藏馆**只存书目与网盘地址，不存文件、不代理下载。分类带序号前缀，条目列出提取码与链接状态；状态由每周体检维护，失效的条目在详情页标题旁和列表里都会标出来。条目本身跟着网盘走：网盘里多一个文件，站上多一条；网盘里拿掉，站上也拿掉。

首页的几个页签共用同一套卡片外壳与 hero，数据各来自 `content/` 下自己那棵内容树。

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
│   ├── notes/                私家笔记：manifest + 卷目录 + 章 md
│   └── treasure/             珍藏馆：分类 manifest + 条目 md + health.json
├── scripts/                  内容构建、Markdown 渲染、链接体检
├── manual/                   部署说明、设计取舍、页面截图
├── assets/brand/             标识源文件与品牌展示页
└── package.json              根，只做编排
```

职责划分得很明确：`app/web` 只管浏览器里发生的事，`app/api-worker` 只管请求进来之后的事，根目录只负责把两者串成一次部署，本身不写业务代码。`content/` 只提供内容，不提供外观，外壳不认识任何一本具体的书。

`app/web/public/content/` 是生成物，每次构建前整目录重写，不进仓库。

## 内容规范

目录与服务端强校验的部分：

- 卷、章、分类一律 `NN-名字`，正文序号从 `01` 起，卷和卷首那一章可以用 `00` 当引子，格式不对构建直接失败。
- 卷名、章名四字；所有 `.md` 的标题都按这条来，正文小标题不限字数。本文件的主标题是唯一例外。
- 章头信息固定三行：`title` / `summary` / `updated`，前两个缺一个构建就停。
- 条目头信息：`title` / `summary` / `panUrl` / `panCode` / `tags` / `updated`，提取码不写进正文。
- 五个容器：`:::lead`、`:::compare`、`:::demo`、`:::quota`、`:::pit`，除此之外不接受自定义 HTML。

新增一本书、一个分类、一个条目的完整步骤写在 [CONTRIBUTING.md](CONTRIBUTING.md)。

上面几条只是构建会拦下来的硬性约束，具体怎么写不在本文件展开，而是写在站点内的一本书里：运行 `npm run dev` 之后打开 `/grammar`，线上路径相同。目录编号、头信息、五个容器、篇幅与摘要的口径都在那本书里逐条说明，并配有可以直接点的示例。

改版式、调整卷章之前建议先读一遍，格式上的疑问在那本书里基本都有答案。

## 配置约定

界面上的文字、站点身份、状态名都不许写死在组件里：

| 位置                              | 管什么                                                                                 |
| --------------------------------- | -------------------------------------------------------------------------------------- |
| `app/web/site.json`               | 站点名、标识、描述、语言、主题色、主题存储键、友链、许可、sw 版本                      |
| `app/web/src/config/site.ts`      | 读上面那份 JSON，导出给代码用                                                          |
| `app/web/src/config/text.ts`      | 全部界面文案，带插值的写成函数                                                         |
| `app/web/src/constants/status.ts` | 链接状态的取值与显示名；书与分类的状态写在各自 `manifest.json`，这里只登记显示名与款式 |
| `app/web/src/utils/date.ts`       | 日期格式化，`updated` 的显示统一走这里                                                 |
| `app/web/src/styles/tokens.css`   | 设计 token：栅格宽度、圆角、主色、警示色、状态标配色                                   |

`site.json` 在构建时被 Vite 配置读走，注入到 `index.html`、`manifest.webmanifest`、`sw.js`，所以改站点名不用动这三处；改完要重启 `npm run dev`，热更新不会重读它。

## 常用命令

| 命令                    | 作用                                              |
| ----------------------- | ------------------------------------------------- |
| `npm install`           | 装依赖                                            |
| `npm run dev`           | 编译内容后起 Vite，5173                           |
| `npm run build:content` | Markdown 编译成 JSON                              |
| `npm run typecheck`     | `vue-tsc --noEmit`                                |
| `npm run build`         | 编译内容 + 构建前端                               |
| `npm run preview`       | 预览构建产物                                      |
| `npm run cf:dev`        | 完整构建后起 Worker，8787，看真实的静态与回退顺序 |
| `npm run crawl`         | 跑一次网盘爬取，生成或更新条目 md                 |
| `npm run crawl:dry`     | 只列目录、建分享，不写文件                        |
| `npm run check:links`   | 本地跑一遍网盘链接体检                            |
| `npm run deploy`        | 完整构建后部署到 Cloudflare                       |

## 链接体检

`scripts/check-links.mjs` 逐个访问条目里的网盘地址：404、410 判为失效；200 但页面里出现「分享已取消」「链接不存在」之类字样也判失效；403、429、5xx、超时、证书问题记为未知，且不写入结果。网盘对陌生 UA 返回 403 属于常态，如果把它算作失效，整库会在一夜之间全部标红。

失效结果写进 `content/treasure/health.json`，构建时注入为 `linkStatus`，列表与详情页据此渲染。`.github/workflows/check-links.yml` 每周一北京时间 09:30 运行一次，排在爬取之后半小时；只有失效集合发生变化才提交，避免每周产生空提交。判出新死链的那一轮会主动标红，GitHub 按「仅失败时通知」发一封信。

## 部署上线

Worker 名 `library`，静态产物来自 `app/web/dist`，`/api/*` 先过 Worker，其余走 SPA 回退，自定义域 `library.guohv.com`。推 `main` 由 `.github/workflows/deploy.yml` 发布，仓库里要放 `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID` 两条密钥。域名、令牌权限、密钥怎么填、回滚、常见问题都写在 [manual/部署说明.md](manual/部署说明.md)。

为什么是这套架构、放弃了哪些方案，写在 [manual/设计取舍.md](manual/设计取舍.md)。

## 项目状态

框架已跑通，内容在补。私家笔记与珍藏馆往里加什么，取决于作者自己读什么、写什么，这份说明不逐本登记，打开站点首页即可看到现有书目。

写作口径只有一个来源：私家笔记下的《站内书写规范》。珍藏馆现有条目中包含占位地址，会按正式规范逐条重录。

## 许可声明

代码 [MIT](LICENSE)，`content/` 下的文字与图片 [CC BY-NC-SA 4.0](LICENSE-CONTENT.md)。珍藏馆只收录地址与提取码，文件版权归各自权利人。
