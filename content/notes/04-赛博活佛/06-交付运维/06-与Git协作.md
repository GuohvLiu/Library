---
title: 与Git协作
summary: 令牌进 secret，发布交给 Actions；构建在仓库、部署在云上，中间只有一条命令
updated: 2026-12-10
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

## 一个容易忽略的：token 权限要够

Cloudflare 那枚令牌，权限里必须有：

```text
Account → Workers Scripts → Edit
```

少了这一项，本地可能能发（用的是登录态），CI 一定失败，报 `Authentication error`。

**本地成功不能证明 CI 能成**，两套身份。

## 定时任务和内网访问

Actions 里跑 `wrangler` 也可以调 D1：

```yaml
- run: npx wrangler d1 migrations apply beehive --remote
  env:
    CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
    CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
```

迁移放 CI 里跑，要确认两件事：幂等、不会和发布并发。

**顺序上先迁移后部署**，不然新代码可能引用还没建的列。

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
