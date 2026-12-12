---
title: scheduled处理
summary: 和 fetch 并列的另一个出口；三十行，先备份再清理，成功打心跳失败发告警
updated: 2026-12-10
---

:::lead
定时任务的入口不是 HTTP，是一个和 fetch 平级的函数；写法上只有一处不同——它没有请求，也没有响应
:::

## 挂上去

```ts
export default {
  fetch: app.fetch,
  async scheduled(
    controller: ScheduledController,
    env: Bindings,
  ): Promise<void> {
    console.log(
      `scheduled run at ${new Date(controller.scheduledTime).toISOString()}`,
    );
    await runScheduled(env);
  },
} satisfies ExportedHandler<Bindings>;
```

`fetch` 和 `scheduled` 并列，都是 default export 的成员。有几个入口就写几个。

## 参数只有两个

```text
controller   有 scheduledTime（这次是几点该跑的）、cron（哪条规则触发的）
env          绑定和变量
```

**没有 request，没有 response，没有返回值要求。** 抛异常就是失败。

`controller.scheduledTime` 是"计划时间"，不是"实际时间"。迟到时这两个差多少，能看出积压程度。

## 三十行主干

```ts
export async function runScheduled(env: Bindings): Promise<void> {
  const db = createD1Db(env.DB);
  const retentionDays = resolveRetentionDays(env.BACKUP_RETENTION_DAYS);
  const outcome = await runBackup(env, { trigger: "cron" });

  await createOpsUsecases(db).housekeeping(retentionDays * 86_400_000);

  if (outcome.ok) {
    await pingHealthcheck(env);
    return;
  }

  await notify(
    env,
    `蜂巢授权平台备份失败：${outcome.message ?? "unknown error"}\n时间：${new Date(outcome.at).toISOString()}`,
  );
}
```

四件事，顺序不能变：**先备份（要紧的）、再清理（可延后的）、成功打心跳、失败发告警。**

如果先清理后备份，清理一旦卡住，备份就不跑了——而备份比清理重要得多。

## 为什么 backup 返回结果而不抛异常

```ts
let outcome: BackupOutcome = { ok: false, key: null, size: 0, at, message: null };
try { ... } catch (error) { outcome = { ok: false, ... } }
```

它在内部把异常吃掉了，返回一个带 `ok` 的对象。

**这是故意的。** 理由：备份失败之后还要写一条台账（`backup_runs` 表里记一条 `failed`），如果直接抛，这条记录就写不进去，事后完全查不到"哪天开始失败的"。

**失败也要留痕。** 这是定时任务里最容易被忽略的一条设计。

## 能跑多久

```text
一次 scheduled 的墙钟时间上限    15 分钟
一次 scheduled 的 CPU 上限       免费档 10 毫秒，付费档 30 秒起
```

两把尺子要分开看。**15 分钟是"这个请求可以挂着多久"**，等数据库、等外部接口的时间都算在里面但不吃 CPU；**CPU 才是真正卡你的那条**——免费档和 HTTP 请求一样只有 10 毫秒。

这就是为什么免费档上"备份整库、生成报表"这类活跑不完：不是超时，是算到一半 CPU 就用光了，报一个 `Worker exceeded CPU time limit`。

跑得久就该拆：先做完关键的、记下进度，下一次接着做。真要重计算，挪到 GitHub Actions 那台完整的机器上。再往细里说，免费档那条 10 毫秒是按"这一段代码真正在执行"算的，一次 `SELECT` 等待回来的几百毫秒并不计入——所以定时任务能做的是"多问几次库"，不是"在内存里算一遍"。

## 日志

`console.log` 在 `wrangler tail` 里能看到。定时任务没别人看，日志就是你唯一的现场。

**建议每次都打一行开头**（像上面那样），这样在日志流里能清楚看出"这一轮从哪儿开始"。

## 别在里面调用自己的接口

```ts
// 别这样
await fetch("https://beehive.guohv.com/api/backup", { ... });
```

理由：多一次网络往返、多一次鉴权、还要处理"接口也挂了"的情况。**直接调函数**。

唯一例外是你要验证"线上那个版本"，那属于健康检查，不属于业务。

## 怎么知道它出错了

**`scheduled` 报 `env.DB is undefined`。** 绑定没配，或者本地 `dev` 时没起本地库。

**日志里有开头没有结束。** 中途超时（15 分钟）或抛异常。

**备份一直失败但没人知道。** 告警地址没配（`ALERT_WEBHOOK_URL` 为空时 `notify` 直接 return）。

**任务跑得越来越慢。** 数据在长，导出整库越来越慢。到了十几分钟就该改成分表导出。

**在 `fetch` 里写定时逻辑。** 有人访问才会跑，等于不定时。别混。
