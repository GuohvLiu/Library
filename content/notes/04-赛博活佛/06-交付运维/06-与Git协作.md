---
title: 与Git协作
summary: 令牌进 secret，发布交给 Actions；两段式把检查挡在前面，构建在哪、发到哪都要说清
updated: 2026-12-17
---

:::lead
这一章把"本地能发"变成"推上去就发"；机制不复杂，关键是两个 secret 和一条命令
:::

## 那条命令

```yaml
- name: 发布到 Cloudflare
  run: npm run deploy -w @library/api-worker
  env:
    CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
    CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

`npm run deploy` 在 worker 包里就是 `wrangler deploy`。两个环境变量让它跳过登录。

## 为什么构建在 Actions 里做

```text
代码在仓库 → Actions 拉下来 → 构建 → 把产物推上去
```

而不是"本地构建好，把产物提交上去"。

三个理由：

**一、产物不进仓库。** `dist` 几十上百个文件，提交进去历史会爆炸。

**二、构建环境一致。** 谁推都一样，不依赖你本机装了什么。

**三、能顺手做检查。** typecheck、build 失败就不发。

## 一份能用的最小版

下面是"推上去就发"的最小写法，够跑通：

```yaml
name: 发布

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: deploy
  cancel-in-progress: true

jobs:
  publish:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - name: 发布
        run: npm run deploy -w @library/api-worker
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

`permissions: contents: read` —— 它只需要读代码。**别顺手写 `write`。**

仓库里真实的那份 `deploy.yml` 比这段多两件事：一是接了 `workflow_run`，爬取或体检跑完之后自动接力发布一次；二是一条长 `if`，用来拦"爬取失败时不要发布"。这两处的逐行解释在《github/workflows 系统教程》卷四里，这里不重复。**先跑通上面这段，再去加接力。**

## 令牌要够用

Cloudflare 那枚部署令牌，底线是两项：

```text
Account → Workers Scripts → Edit
Zone → Workers Routes → Edit（限 guohv.com）
```

少了 `Workers Scripts: Edit`，本地可能能发（用的是登录态），CI 一定失败，报 `Authentication error`。**本地成功不能证明 CI 能成**，两套身份。

`Workers Routes: Edit` 管绑域名那一步。域名早早绑好、`routes` 那条不再动，不加也能发；要改自定义域名，没有它就是权限错。

剩下几项按需加，别一次全开：

- `Account → Workers KV Storage → Edit`：脚本里有 KV 绑定、而且 `wrangler.jsonc` 里只写了命名空间名字没写 id 时才要——Wrangler 得去账号里找或建那个命名空间。id 写死了就不必给。
- `Account → D1 → Edit`：流水线里跑迁移才要，见下一节。
- `Account → Account Settings → Read`：只在没传账号 ID 时才用得上；workflow 里传了 `CLOUDFLARE_ACCOUNT_ID` 就可以不管。

区域级权限要先选「特定区域」才能勾，账户级权限只在账户那一组里出现。所以建令牌第一步选起点（Zone 还是 Account）不是随便点的，选错了整份可选列表都不一样，还得「添加新策略」再挂一条。

## 两段式：验证过才发

一个 job 从头干到尾，检查不过也会发出去，因为没东西拦它。拆成两段最省事：

```yaml
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run check
      - run: npm run build

  deploy:
    needs: check
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          workingDirectory: worker
          command: deploy
```

`needs` 是硬闸门，`check` 红着，`deploy` 根本不启动。`if` 把发布面收窄到主干：分支和 PR 只验证，不碰线上。

中间那两行检查脚本的名字按自己仓库的 `package.json` 写。这个仓库里叫 `typecheck` 和 `build`，没有 `lint`，照抄前面的 `npm run lint` 会直接报"没有这个脚本"。

`concurrency` 也要按分支分组并开取消：

```yaml
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

没有它，连着推两次就有两个部署同时在跑，谁最后结束谁生效——可能是旧的那次，因为它的构建先开始、上传后完成。

两段式里写的是 `checkout@v5` 和 `setup-node@v5`。这两个大版本的分界在 Node 运行时：v5 起跑在 Node 24 上，v4 是 Node 20 那一代。GitHub 在 2026 年 9 月 23 日把 Node 20 从托管 runner 上撤掉了，官方要求把还停在 node20 的 action 升上来，所以新写的别抄 `@v4`。再往后还有 v6、v7，改的是凭据存放位置和 fork 拉取策略，跟这一章无关，用到再说。**这个仓库的四份 workflow 目前还停在 `v4`，能跑，迟早要一起升。**

## 工作目录与产物

`workingDirectory` 要指到 `wrangler.jsonc` 所在那层。里面的 `assets.directory` 是相对它的路径，从仓库根直接跑 `wrangler deploy` 会找不到配置。

`dist` 不进仓库，所以 `deploy` 那一段必须自己 `npm run build` 一次。哪怕上一段刚构建过也一样：两个 job 是两台干净的机器，产物不会自己传下去。想省时间就用 `upload-artifact` / `download-artifact` 接一下，代价是多两步。

## 迁移跟着发布

带 D1 的项目，迁移也能交给流水线，不用每次手动敲：

```yaml
- run: npx wrangler d1 migrations apply beehive --remote
  env:
    CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
    CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

`--remote` 打的是线上那个库，去掉它动的是本地那份。这条要在 `wrangler.jsonc` 那一层执行，和上面 `workingDirectory` 的道理一样。另外还要给令牌开 `Account → D1 → Edit`——前面那份清单里没有它，漏了报的是权限错。

放 CI 里跑，两件事要确认：迁移脚本能重复执行（幂等），并且不和发布同时跑。

**顺序上是先迁移、后部署**，不然新代码可能引用还没建的列。放在同一个 job 里，先迁移再 `wrangler deploy`，顺序天然成立；拆成两个 job 就得用 `needs` 串住，否则两件事可能一起开始。

## 这一章和另一本书的关系

工作流文件本身的语法、触发方式、权限模型，是另一个话题。

那部分在《github/workflows 系统教程》里逐键讲过；这里只讲"和 Cloudflare 相关的那几行"。

两边对着看：那边讲"什么时候跑"，这边讲"跑起来之后发到哪"。

## 怎么知道它出错了

**`Authentication error [code: 10000]`。** 令牌不对或权限不够。

**`Could not route to /accounts//workers/scripts`。** 账号 ID 是空的，secret 没传进去。

**构建成功，部署 403。** 令牌只有 `Workers Scripts: Read`。

**部署成功但内容没变。** 构建产物没更新（`build` 被跳过），或者部署的是另一个 Worker（`-w` 指错包）。

**同一次推送触发了两次部署。** 两个 workflow 都在发。检查 `on:` 有没有重叠。