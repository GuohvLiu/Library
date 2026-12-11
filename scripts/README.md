# 脚本目录

构建与运维脚本，一律用 Node 写，不放一次性命令。

- `build-content.mjs`：扫 `content/`，把 Markdown 编译成章节 JSON，写进 `app/web/public/content/`。`dev` 和 `build` 都会先跑它。
- `md-containers.mjs`、`md-code.mjs`：构建时处理自定义容器、代码块和标题锚点。
- `check-links.mjs`：逐条打开珍藏馆条目的网盘链接，判死的写进 `content/treasure/health.json`。
- `pan-crawl.mjs`：按网盘目录生成、删除条目。`--dry` 只列清单，`--share` 建一条分享，`--reset` 清空该目录下的分享后重建。
- `pan.config.mjs`：网盘根路径、建分享之间的间隔、额外跳过的后缀。
- `lib/pan.mjs`：网盘接口，换 token、列目录、建分享、读分享记录、取消分享。
