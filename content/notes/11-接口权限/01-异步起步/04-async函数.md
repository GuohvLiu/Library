---
title: async 函数
summary: await 只是把 then 换个写法，但有几个地方会不一样
updated: 2026-12-10
---

:::lead
async 函数一定返回 Promise；await 只是等它，不会阻塞别人
:::

## 两个关键字

```js
async function load() {
  const res = await fetch("/api/books");
  const data = await res.json();
  return data;
}
```

```text
async   函数标记为异步，返回值自动包成 Promise
await   在这里等结果，等到了继续往下
```

调用：

```js
const data = await load();
```

或者：

```js
load().then((data) => console.log(data));
```

**两种写法等价**，`await` 只是更好读。

## 返回值的包装

```js
async function a() {
  return 1;
}
a() instanceof Promise; // true

async function b() {}
b(); // Promise<undefined>
```

所以 `await` 一个 async 函数的调用，拿到的是 `return` 的值。

## await 不阻塞别人

```js
async function load() {
  console.log("开始");
  await sleep(1000);
  console.log("结束");
}

load();
console.log("我在外面");
```

```text
开始
我在外面
结束
```

**`await` 只暂停当前这个函数，页面的其他事照常跑。**

## try/catch 接得住

```js
async function load() {
  try {
    const res = await fetch("/api/books");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("请求失败", err.message);
    return [];
  }
}
```

**这是 async 最大的好处**：错误处理和同步代码一个样子。

## 循环里 await

```js
// 串行，一个接一个
for (const id of ids) {
  await getBook(id);
}
```

```js
// 并行，一起发
await Promise.all(ids.map((id) => getBook(id)));
```

**用 `forEach` 配 `await` 是最常见的错误**，它不等，直接跑完函数就返回了。

## 一个完整的取数

```js
async function fetchList(params) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`/api/books?${query}`);

  if (!res.ok) {
    throw new Error(`列表加载失败（${res.status}）`);
  }

  const body = await res.json();
  return body.data;
}
```

## 顶层 await

ES 模块里可以直接用：

```js
const config = await fetch("/config.json").then((r) => r.json());
```

只能在模块顶层，不能在普通函数里不加 `async` 直接用。

## 一个取舍

```text
await     好读，出错好处理，串行
then      链式清晰，偶尔更短
```

**业务代码一律 `await`。** 只有在需要显式并行、或者写工具函数时用 `then` 更省事。

## 怎么知道它出错了

- **循环里的请求没有都发出去**：`forEach` 里用了 `await`
- **try/catch 没接住**：忘了 `await`，拿到的是 Promise 本身
- **函数返回了 Promise 但外面没 await**：打印出来是 `Promise { <pending> }`
- **接口明明报错但走了成功分支**：`fetch` 对 4xx/5xx 不 reject，要看 `res.ok`
- **一个慢请求拖住整页**：串行写了本该并行的 `await`
- **控制台一堆 `Promise { <pending> }`**：层层漏 await
