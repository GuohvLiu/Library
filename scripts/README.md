# 脚本目录

构建与运维脚本，一律用 Node 写，不放一次性命令。

- `build-content.mjs`：扫 `content/`，把 Markdown 编译成章节 JSON，写进 `app/web/public/content/`。`dev` 和 `build` 都会先跑它。

计划中还有两个：

- 生成搜索索引，接在内容编译之后
- 抓取用量快照，定时任务里跑