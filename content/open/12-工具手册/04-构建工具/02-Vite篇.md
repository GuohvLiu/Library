---
title: Vite 篇
summary: dev 靠原生 ESM，build 靠 Rollup，两个模式搞清楚
updated: 2026-12-10
---

:::lead
Vite 快的原因很简单：开发时不打包，浏览器直接按需请求模块
:::

## 两个命令

```bash
npm run dev      # 开发服务器，秒起
npm run build    # 生产构建，输出 dist
npm run preview  # 本地预览 dist
```

## 开发为什么快

```text
webpack   启动时把所有模块打成一个包（几秒到几十秒）
Vite      启动时什么都不打，浏览器要哪个给哪个（几百毫秒）
```

第一次打开页面时会稍微加载一下，之后靠缓存。

## 目录

```text
index.html        入口，必须有
src/main.js       应用入口
public/           原样拷贝的静态文件
vite.config.js    配置
dist/             构建输出
```

**`index.html` 在根目录，不是 `public` 里。**

## 一个配置

```js
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
```

## 代理为什么必须有

```text
前端 5173  后端 3000  端口不同 = 跨域
```

代理让浏览器以为 `/api` 是同源，绕开 CORS。

## 别名

```js
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
```

```js
import BookCard from "@/components/BookCard.vue";
```

**不用写一串 `../../`。**

## 环境变量

```bash
VITE_API_BASE=/api
```

```js
const base = import.meta.env.VITE_API_BASE;
```

**只有 `VITE_` 前缀的才会暴露给前端**，其他读不到。

## 静态资源

```text
public/logo.png     → /logo.png        原样拷贝，不处理
src/assets/x.png    → 走构建，带 hash
```

```js
import logo from "@/assets/logo.png";
```

## 一个常见报错

```text
Failed to resolve import "./xxx"
```

**路径大小写在 Windows 上不敏感，在 Linux 上敏感。** 本地能跑 CI 挂掉就是这个。

## 怎么知道它出错了

- **dev 快但页面报 404**：`index.html` 位置不对
- **接口全 404**：代理没配，或者 base 路径不对
- **生产白屏**：`base` 配错，或者路由用了 history 模式但服务器没配回退
- **环境变量是 undefined**：少了 `VITE_` 前缀
- **本地正常服务器失败**：文件名大小写
- **改了依赖要重启 dev**：Vite 会预构建，重启一次更稳
