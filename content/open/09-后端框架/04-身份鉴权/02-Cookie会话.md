---
title: Cookie会话
summary: 设置、读取、清除，以及 CSRF 和 SameSite
updated: 2026-12-10
---

:::lead
Cookie 是浏览器自动帮你带的东西；这个"自动"既是便利也是风险
:::

## 设置

```js
res.cookie("token", value, {
  httpOnly: true,
  secure: config.isProd,
  sameSite: "lax",
  maxAge: 7 * 24 * 3600 * 1000,
  path: "/",
});
```

```text
httpOnly   js 无法通过 document.cookie 读取
secure     只在 https 下发送
sameSite   Lax（默认）/ Strict / None
maxAge     毫秒，不设就是会话 Cookie，关浏览器消失
```

## 读取

```js
import cookieParser from "cookie-parser";
app.use(cookieParser());

req.cookies.token;
```

不装 `cookie-parser` 就要自己解析 `req.headers.cookie` 字符串。

## 清除

```js
res.clearCookie("token", { path: "/" });
```

**`path` 必须和设置时一致**，否则清不掉。

## SameSite 三档

```text
Strict   任何跨站请求都不带，最安全，但从外站点进来会显示未登录
Lax      顶级导航的 GET 请求会带，日常够用
None     都带，必须配 Secure
```

**后台默认用 Lax。** 前后端跨域部署时才需要 `None + Secure`。

## CSRF 是什么

浏览器会自动带上 Cookie，攻击者只要诱导你访问一个页面，那个页面就能发出带上你 Cookie 的请求。

```html
<!-- 攻击者的页面 -->
<form action="https://your-site.com/api/books/1/delete" method="POST">
  <input type="submit" />
</form>
```

你登录着，Cookie 自动带上，请求就成功了。

## 防 CSRF 的三种办法

**一、SameSite=Lax。**

最简单的办法，能挡掉绝大多数跨站 POST。

**二、校验 Origin。**

```js
const origin = req.get("Origin");

if (origin && !allowOrigins.includes(origin)) {
  return res.status(403).end();
}
```

**三、CSRF token。**

```text
服务端生成随机 token，放在页面里
提交时一起带上，服务端比对
```

`csurf` 这个包已经停止维护，新项目用前两种就够。

## 为什么不用 localStorage 存令牌

```text
localStorage 能被 js 读取
一旦有 XSS，令牌直接被偷走
Cookie 加了 httpOnly，XSS 偷不到
```

**这是“用 Cookie 存令牌”的主要理由。**

代价是要处理 CSRF。相比 XSS，CSRF 更容易防。

## 一个完整流程

```js
// 登录
app.post("/login", async (req, res) => {
  const user = await verifyPassword(req.body.name, req.body.password);
  if (!user)
    return res.status(401).json({ ok: false, message: "账号或密码不对" });

  const token = signToken({ uid: user.id });
  res.cookie("token", token, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: "lax",
    maxAge: 7 * 24 * 3600 * 1000,
    path: "/",
  });

  res.json({ ok: true });
});

// 退出
app.post("/logout", (req, res) => {
  res.clearCookie("token", { path: "/" });
  res.json({ ok: true });
});
```

## 怎么知道它出错了

- **登录后刷新就掉线**：Cookie 没设 `path: "/"`，或者 domain 不对
- **`secure` 开了但本地是 http**：Cookie 设不上
- **清不掉登录态**：`clearCookie` 的 path 和设置时不一样
- **跨域不发送 Cookie**：`SameSite` 不是 `None`，或者没设 `credentials`
- **被 CSRF 打了**：没设 `SameSite`，也没校验 Origin
- **Cookie 里有中文乱码**：值要先 `encodeURIComponent`
