---
title: ORM 入门
summary: Prisma 四个动作：写 schema、生成客户端、查询、改结构
updated: 2026-12-10
---

:::lead
ORM 把 SQL 换成方法调用；省的是重复，不是理解
:::

## 一份 schema

```prisma
model Book {
  id        Int      @id @default(autoincrement())
  title     String
  slug      String   @unique
  category  String
  chapters  Chapter[]
  createdAt DateTime @default(now())
}

model Chapter {
  id     Int    @id @default(autoincrement())
  bookId Int
  book   Book   @relation(fields: [bookId], references: [id], onDelete: Cascade)
  no     Int
  title  String
}
```

**`onDelete: Cascade` 放在关系上，删书会连带删章。**

## 生成

```bash
npx prisma generate
npx prisma migrate dev --name init
```

```text
generate    根据 schema 生成类型安全的客户端
migrate     对比 schema 和数据库，生成并执行迁移
```

## 四个动作

```js
// 查
const list = await prisma.book.findMany({
  where: { category: "notes" },
  orderBy: { createdAt: "desc" },
  take: 20,
  skip: 0,
});

// 查一条
const one = await prisma.book.findUnique({ where: { slug: "pan-crawl" } });

// 增
const created = await prisma.book.create({
  data: { title: "新书", slug: "new", category: "notes" },
});

// 改
await prisma.book.update({ where: { id: 1 }, data: { title: "改名" } });

// 删
await prisma.book.delete({ where: { id: 1 } });
```

**方法名就是意图，很难写错。**

## 关联查询

```js
const book = await prisma.book.findUnique({
  where: { slug: "pan-crawl" },
  include: { chapters: { orderBy: { no: "asc" } } },
});
```

**`include` 取关联数据，一次查询搞定。**

## 条件构造

```js
const where = {};
if (category) where.category = category;
if (kw) where.title = { contains: kw };

const list = await prisma.book.findMany({ where });
```

**动态条件就是拼对象。**

## 原生 SQL 兜底

```js
const rows = await prisma.$queryRaw`
  SELECT category, COUNT(*) AS n FROM Book GROUP BY category
`;
```

**复杂统计还是写 SQL 更直接。** 注意上面的写法是参数化的模板，别拼字符串。

## ORM 的边界

```text
适合    日常增删改查、关联读取
不适合  复杂报表、批量更新、极致性能
```

**该写 SQL 的时候就写 SQL，不用较劲。**

## 怎么知道它出错了

- **改了 schema 没生效**：没跑 `generate`
- **迁移报 drift**：数据库被手动改过
- **N+1 查询**：循环里 `findUnique`，改用 `include`
- **删书报外键错误**：没配 `onDelete`
- **类型对不上**：schema 和数据库不一致
- **查询很慢**：`where` 的字段没建索引，要加 `@@index`
