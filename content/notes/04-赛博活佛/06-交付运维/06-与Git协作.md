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
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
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

仓库里真实的那份 `deploy.yml` 比这段多两件事：一是接了 `workflow_run`，爬取或体检跑完之后自动接力发布一次；二是一条长 `if`，用来拦"爬取失败时不要发布"。这两处的逐行解释在《工作流程系统教程》卷四里，这里不重复。**先跑通上面这段，再去加接力。**

## 令牌要够用

Cloudflare 那枚部署令牌，权限里必须有：

```text
Account → Workers Scripts → Edit
Account → Workers KV Storage → Edit
Zone → Workers Routes → Edit（限 guohv.com）
Account → Account Settings → Read
```

少了 `Workers Scripts: Edit`，本地可能能发（用的是登录态），CI 一定失败，报 `Authentication error`。**本地成功不能证明 CI 能成**，两套身份。

另外三项各自管一件事：

- `KV Storage: Edit`：`wrangler deploy` 上传前会核对脚本里声明的 KV 绑定在账号里存在，没权限连核对都做不了。
- `Workers Routes: Edit`：`routes` 里写 custom domain 时，绑域名这一步走它。
- `Account Settings: Read`：只在没传账号 ID 时才用得上；workflow 里传了 `CLOUDFLARE_ACCOUNT_ID` 就可以不管，留着是防以后不带 ID 跑。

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

`concurrency` 也要按分支分组并开取消：

```yaml
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

没有它，连着推两次就有两个部署同时在跑，谁最后结束谁生效——可能是旧的那次，因为它的构建先开始、上传后完成。

## 工作目录与产物

`workingDirectory` 要指到 `wrangler.jsonc` 所在那层。里面的 `assets.directory` 是相对它的路径，从仓库根直接跑 `wrangler deploy` 会找不到配置。

`dist` 不进仓库，所以 `deploy` 那一段必须自己 `npm run build` 一次。哪怕上一段刚构建过也一样：两个 job 是两台干净的机器，产物不会自己传下去。想省时间就用 `upload-artifact` / `download-artifact` 接一下，代价是多两步。

## 这一章和另一本书的关系

工作流文件本身的语法、触发方式、权限模型，是另一个话题。

那部分在《Git 工作流系统教程》里逐键讲过；这里只讲"和 Cloudflare 相关的那几行"。

两边对着看：那边讲"什么时候跑"，这边讲"跑起来之后发到哪"。

## 怎么知道它出错了

**`Authentication error [code: 10000]`。** 令牌不对或权限不够。

**`Could not route to /accounts//workers/scripts`。** 账号 ID 是空的，secret 没传进去。

**构建成功，部署 403。** 令牌只有 `Workers Scripts: Read`。

**部署成功但内容没变。** 构建产物没更新（`build` 被跳过），或者部署的是另一个 Worker（`-w` 指错包）。

**同一次推送触发了两次部署。** 两个 workflow 都在发。检查 `on:` 有没有重叠。