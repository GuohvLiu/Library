---
title: 让 Worker 读一次 D1
summary: 从建库到一次批量写入，把“没有交互式事务”这件事讲成能照着做的步骤。
order: 3
updated: 2026-12-08
tags: [数据层, D1, 配额]
demo: b03-d1-batch
---

## 结论

D1 的内核是 SQLite，但它不是你以为的那个 SQLite。它没有可以跨语句持有的连接，也没有 `BEGIN … COMMIT` 那种交互式事务。一次请求里要保证“全成或全不成”，只有 `batch()` 一条路。

## 为什么只能 batch

本机的 `better-sqlite3` 是同步的、独占一个文件句柄，你可以开事务、中间读一次、再决定要不要提交。D1 把这些能力收走了：每一次 `prepare()` 都是一次独立的远程调用，语句之间没有任何会话状态。

| 你在本机写的 | 在这里必须写成的 |
| --- | --- |
| `db.transaction(fn)` 里连续执行多条 | 先把所有语句 `prepare()` 好，一次 `batch()` 提交 |
| `BEGIN` → 读 → 判断 → `COMMIT` | 判断逻辑放到语句之前，用一次 `batch()` 收尾 |
| 失败时手动 `ROLLBACK` | `batch()` 内部任一条失败，整批自动回滚 |

这条规则会往外扩散：只要业务里出现“先查再写”，就得把“查”挪到事务外面，或者用带条件的 `UPDATE … WHERE` 把判断压进 SQL 里。

## 最小实现

下面这段是下单的写入路径。三件事要同时成立：库存扣减不能变成负数、订单行和明细行必须一起出现、整条链路只提交一次。

```ts title="src/repo/order.ts" {6-14} example=examples/b03-d1-batch
export async function createOrder(db: D1Database, input: OrderInput) {
  const now = Date.now()
  const orderId = crypto.randomUUID()

  const statements = [
    db
      .prepare('UPDATE stock SET qty = qty - ? WHERE sku = ? AND qty >= ?')
      .bind(input.qty, input.sku, input.qty),
    db
      .prepare('INSERT INTO orders (id, sku, qty, created_at) VALUES (?, ?, ?, ?)')
      .bind(orderId, input.sku, input.qty, now),
    db
      .prepare('INSERT INTO order_items (id, order_id, sku, qty) VALUES (?, ?, ?, ?)')
      .bind(crypto.randomUUID(), orderId, input.sku, input.qty),
  ]

  const results = await db.batch(statements)

  // 第一条是条件更新：改到 0 行说明库存不够，整批已经回滚
  if (results[0].meta.changes === 0) {
    throw new OrderError('INSUFFICIENT_STOCK')
  }

  return { id: orderId, createdAt: now }
}
```

注意 `results[0].meta.changes`：它返回的是真实行数，不是布尔值。条件更新改到 0 行时 `batch` 并不会报错，所以库存不足这个分支必须自己判断。

:::demo{id="b03-d1-batch" caption="点两次：一次正常下单，一次注入失败，看写入行数怎么变"}
:::

表结构放在同一份迁移里，`orders` 与 `order_items` 的主键都用字符串 UUID，避免自增主键在批量写入时产生依赖。

```sql title="db/schema.sql" example=examples/b03-d1-batch
CREATE TABLE stock (
  sku   TEXT PRIMARY KEY,
  qty   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE orders (
  id         TEXT PRIMARY KEY,
  sku        TEXT NOT NULL,
  qty        INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE order_items (
  id       TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  sku      TEXT NOT NULL,
  qty      INTEGER NOT NULL
);

CREATE INDEX idx_orders_created ON orders (created_at DESC);
```

:::quota
一次下单写 2 行（orders 一条、order_items 一条；库存更新按扫描行计）。免费额度每天 10 万行写入，等于 **5 万单/天**。文档站和演示站共用这个池子，所以演示库必须每天清一次。
:::

:::pit
本地 `wrangler dev` 里 `BEGIN` 是能跑通的，因为本地跑的是真 SQLite 文件。部署上去第一次调用就报 `D1_ERROR: cannot start a transaction within a transaction`。别拿本地通过当验收。
:::

## 下一步

写入跑通之后，读的那一侧才是真正花钱的地方：`rows read` 按扫描行计费，`OFFSET` 分页会把整张表扫一遍。下一篇换成 keyset 分页，同一个接口能把额度消耗压下一个数量级。