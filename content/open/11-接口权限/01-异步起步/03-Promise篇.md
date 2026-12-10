---
title: Promise 篇
summary: 三种状态、链式传递、常用静态方法，一次说清
updated: 2026-12-10
---

:::lead
Promise 是一个"将来会有结果"的盒子；它一旦定下来，就再也不会变
:::

## 三种状态

```text
pending    等着
fulfilled  成功，带一个值
rejected   失败，带一个原因
```

**只能从 pending 变一次**，之后锁死。

## 造一个

```js
const p = new Promise((resolve, reject) => {
  setTimeout(() => {
    resolve("好了");
  }, 300);
});
```

```js
p.then((v) => console.log(v));  // 好了
```

## 消费

```js
fetch("/api/books")
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((err) => console.error(err))
  .finally(() => console.log("结束"));
```

```text
then     成功时
catch    出错时
finally  不论成败都执行
```

## 链式是怎么传的

```js
Promise.resolve(1)
  .then((v) => v + 1)      // 返回 2
  .then((v) => v * 10)     // 返回 20
  .then((v) => console.log(v));  // 20
```

**`then` 的返回值会传进下一个 `then`。** 返回 Promise 的话，会自动拆开：

```js
Promise.resolve(1)
  .then((v) => Promise.resolve(v + 1))
  .then((v) => console.log(v));  // 2
```

## 错误会一路往后传

```js
Promise.resolve()
  .then(() => { throw new Error("炸了"); })
  .then(() => console.log("不会执行"))
  .catch((e) => console.log("接住：", e.message));
```

中间的 `then` 全被跳过，直接进 `catch`。

**这就是 Promise 比回调强的地方：一处 catch，管住整条链。**

## 四个静态方法

```js
Promise.all([a, b, c])       // 全成功才成功，一个失败就失败
Promise.allSettled([a, b, c]) // 全部结束，返回每项状态
Promise.race([a, b])         // 谁先结束用谁
Promise.any([a, b])          // 谁先成功用谁
```

## all 与 allSettled

```js
const [books, tags] = await Promise.all([
  getBooks(),
  getTags(),
]);
```

一个失败就整体失败，适合**几个请求都必须要**的场景。

```js
const results = await Promise.allSettled([getBooks(), getTags()]);
const ok = results.filter((r) => r.status === "fulfilled");
```

要"能拿几个拿几个"，用 `allSettled`。

## 一个常用：超时

```js
function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error("超时")), ms);
  });
  return Promise.race([promise, timeout]);
}
```

## 拒绝没被接住会怎样

```js
Promise.reject(new Error("没人管"));
```

浏览器控制台会报 `UnhandledPromiseRejection`。Node 新版本默认会**让进程退出**。

**每个 Promise 链的末尾都要有 `catch`。**

## 怎么知道它坏了

- **报 UnhandledPromiseRejection**：某个分支漏了 catch
- **`all` 整体失败但只有一个请求挂了**：该用 `allSettled`
- **`then` 里没 return**：下一个 `then` 拿到 undefined
- **`new Promise` 里忘了调 resolve**：永远 pending
- **在 `new Promise` 里包了一个已经返回 Promise 的函数**：多余，直接返回就行
- **catch 之后继续 then**：错误被吞掉，后面的 then 会正常跑