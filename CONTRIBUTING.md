# 参与贡献

感谢愿意花时间。这个仓库一半是代码，一半是书，两部分都能贡献：改程序、写章、报勘误、修链接。

## 开始之前

先确认几件事，能省掉后面大量来回：

- 本站是**纯静态**站点，没有数据库、没有登录、没有后台。不要提交需要服务端渲染或持久化存储的方案。
- 珍藏馆**只存网盘地址与提取码**，不存文件、不代理下载。涉及“帮忙转存”“做个下载接口”的提议不会被合并。
- 界面文案、站点身份、状态名一律走配置（`app/web/site.json`、`src/config/text.ts`、`src/constants/status.ts`），代码里不写死中英文。
- Node.js 22 及以上，包管理器用 npm，仓库是 npm workspaces。

## 本地运行

```bash
npm install
npm run dev
```

`dev` 会先跑 `build:content` 把 Markdown 编译成 JSON，再起 Vite。改完 `.md` 需要重新执行一次 `npm run build:content`，或者重跑 `npm run dev`。

常用命令：

| 命令                    | 作用                                       |
| ----------------------- | ------------------------------------------ |
| `npm run build:content` | 编译内容，产物在 `app/web/public/content/` |
| `npm run check:links`   | 本地跑一遍网盘链接体检                     |
| `npm run typecheck`     | 类型检查，提交前必须过                     |
| `npm run build`         | 完整构建，提交前必须过                     |
| `npm run preview`       | 预览构建产物                               |

## 目录约定

```
app/web/          前端（Vue3 + Vite）
app/api-worker/   Worker（Hono），目前只留骨架
content/notes/     私家笔记的书
content/treasure/ 珍藏馆的条目
scripts/          内容构建与链接体检
manual/           部署说明与设计取舍
```

`app/web/public/content/` 是生成物，每次构建前整目录删除，不进仓库，也不要手改。

## 章的写法

新增一本书：在 `content/notes/` 下建目录 `书id`，放 `manifest.json`：

```json
{
  "id": "grammar",
  "order": 0,
  "name": "书写规范教程",
  "summary": "一句话说清这本书讲什么。",
  "tags": ["Markdown", "规范"],
  "status": "连载中"
}
```

书的地址不写在 manifest 里，构建按 `id` 生成；`status` 写一句中文，卡片右上角和书页概览都用它。

卷与章是两层目录，都以 `NN-名字` 命名：

```
content/notes/01-基本语法/01-基本写法/04-头部信息.md
```

- 序号从 `01` 起，卷可以从 `00` 起当引子。
- **卷名、章名统一四字**，超出就换词，别用长句。
- 每章开头三行 front-matter，`title` 与 `summary` 缺一个构建都会报错：

```yaml
---
title: 头部信息
summary: 一句话概括本章，会出现在目录与搜索结果里。
updated: 2026-12-07
---
```

- 正文小标题也用四字，`##` 起跳，不跳级。
- 代码块写语言名；需要可运行示例用 `:::demo` 容器，组件放在 `app/web/src/demos/`。

## 条目写法

新增分类：`content/treasure/` 下建 `NN-分类名` 目录，放 `manifest.json`：

```json
{
  "id": "web",
  "name": "Web技术",
  "summary": "一句话说清这类收录什么。",
  "tags": ["前端", "文档"],
  "status": "持续收录"
}
```

`id` 全局唯一，目录前缀的数字就是分类排序；`status` 与书卡同一个字段，写一句中文即可。条目是 md 文件，文件名前缀即条目序号，正文可以为空：

```yaml
---
title: Hono 文档合集
src: Hono 文档合集.pdf
kind: file
format: PDF
size: 12.4 MB
summary: 一句话说清这份资料值不值得下。
panUrl: https://pan.baidu.com/s/xxxxxxxx
panCode: h7rn
tags: [Hono, Workers]
updated: 2026-12-04
---
```

- `panUrl`、`panCode` 必填，别把提取码写进正文。
- `src` 是网盘里的原名，也是增量比对的依据，填了就别改；`kind` 写 `file` 或 `folder`，文件夹不写 `format` 和 `size`。
- 同一分类内序号不能重复，构建会报错。
- 只在确有内容时录入，不要为凑数填假链接。

## 链接体检

`scripts/check-links.mjs` 读所有条目的 `panUrl` 逐个访问：404、410 判为失效；200 但页面含「分享已取消」「链接不存在」等字样也判失效；403、超时、证书问题一律记未知、不落盘。失效结果写进 `content/treasure/health.json`，构建时注入到页面。

- `.github/workflows/check-links.yml` 每周一北京时间 09:30 自动跑一次，有变化才提交；判出新死链那一轮会标红并发信。
- 本地想复现：`npm run check:links`。
- `health.json` 别手改，它是机器写的。要临时验证可以把某条改成 `dead` 看一眼效果，记得改回来。

## 提交规范

- 一次提交只说一件事，标题写成「改了什么」而不是「update」。例如：`内容：补写边缘存储一卷`、`前端：搜索面板补条目徽章`。
- 提交前跑 `npm run typecheck` 和 `npm run build`，两条都过再提。
- 不要提交 `app/web/public/content/`、`dist/`、`node_modules/`。
- 分支名用小写连字符，例如 `content/edge-storage`。

## 许可说明

代码走根目录 `LICENSE`（MIT），`content/` 下的文字与图片走 `LICENSE-CONTENT.md`（CC BY-NC-SA 4.0）。提交即表示同意以对应许可发布。

## 问题反馈

- 页面报错、按钮失效、样式错位 → 用「功能异常」模板。
- 错别字、章归属不对、网盘链接失效 → 用「内容勘误」模板，写清哪本书哪一章。

描述里贴上报错的原文和截图，比“打不开”有用一百倍。
