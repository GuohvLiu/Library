---
title: Pinia 入门
summary: 一个 defineStore 就够了，两种写法怎么选，以及为什么它取代了 Vuex
updated: 2026-12-10
---

:::lead
Pinia 把 Vuex 那四件套合成一件；新项目直接用它，不用再犹豫
:::

## 为什么换

Vuex 的 mutations 那一层，实际开发中只是在做“转发”：action 调 mutation，mutation 改 state。多写一层，收益不明显。

Pinia 直接把这个环节砍了：**改 state 就是改 state**，异步也放在方法里。

顺便还解决了几个老问题：

- 不用 `namespaced`，每个仓库天生独立
- TypeScript 推断完整，不用写一堆类型
- 支持组合式写法
- 体积更小

## 装上

```bash
npm i pinia
```

```js
// main.js
import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";

createApp(App).use(createPinia()).mount("#app");
```

## 两种写法

**选项式**，接近 Vuex 的样子：

```js
// stores/counter.js
import { defineStore } from "pinia";

export const useCounterStore = defineStore("counter", {
  state: () => ({
    count: 0,
    list: [],
  }),
  getters: {
    double: (state) => state.count * 2,
  },
  actions: {
    inc() {
      this.count++;
    },
    async load() {
      this.list = await api.list();
    },
  },
});
```

**组合式**，和写组件一样：

```js
import { defineStore } from "pinia";
import { computed, ref } from "vue";

export const useCounterStore = defineStore("counter", () => {
  const count = ref(0);
  const list = ref([]);

  const double = computed(() => count.value * 2);

  function inc() {
    count.value++;
  }

  async function load() {
    list.value = await api.list();
  }

  return { count, list, double, inc, load };
});
```

两种都能用。**组合式更灵活**（能用 `watch`、能组合其他函数），选项式更规整。团队选一个，别混。

## 在组件里用

```js
import { useCounterStore } from "@/stores/counter";

const store = useCounterStore();

store.count;      // 读
store.inc();      // 改
store.double;     // 派生
```

带 `store.` 前缀最稳妥，一眼看出数据来自仓库。

## storeToRefs

直接解构会丢响应：

```js
const { count, double } = useCounterStore(); // count 是死的
```

要解构用 `storeToRefs`：

```js
import { storeToRefs } from "pinia";

const store = useCounterStore();
const { count, double } = storeToRefs(store);

count.value++; // 有效
```

**方法不要用 `storeToRefs`**，直接从 store 上取就行：

```js
const { count } = storeToRefs(store);
const { inc } = store;
```

## getters 与 computed 的对应

选项式的 `getters` 参数是 `state`，组合式的 `computed` 直接读 ref。带参数的派生值：

```js
// 选项式
getters: {
  byId: (state) => (id) => state.list.find((i) => i.id === id),
}

// 组合式
const byId = computed(() => (id) => list.value.find((i) => i.id === id));
```

## 一个能跑的登录仓库

```js
// stores/user.js
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { login as loginApi, me } from "@/api/auth";

export const useUserStore = defineStore("user", () => {
  const token = ref(localStorage.getItem("token") || "");
  const info = ref(null);

  const isLogin = computed(() => !!token.value);
  const isAdmin = computed(() => info.value?.role === "admin");

  async function login(form) {
    const res = await loginApi(form);
    token.value = res.token;
    localStorage.setItem("token", res.token);
    await loadInfo();
  }

  async function loadInfo() {
    if (!token.value) return;
    info.value = await me();
  }

  function logout() {
    token.value = "";
    info.value = null;
    localStorage.removeItem("token");
  }

  return { token, info, isLogin, isAdmin, login, loadInfo, logout };
});
```

组件里：

```vue
<script setup>
import { storeToRefs } from "pinia";
import { useUserStore } from "@/stores/user";

const store = useUserStore();
const { isLogin, isAdmin } = storeToRefs(store);
</script>

<template>
  <p v-if="isLogin">已登录</p>
  <RouterLink v-if="isAdmin" to="/admin">后台</RouterLink>
</template>
```

## 怎么知道它坏了

- **`getActivePinia was called but there was no active Pinia`**：`main.js` 里忘了 `use(createPinia())`
- **解构后不响应**：没用 `storeToRefs`
- **`this` 是 undefined**：组合式写法里用了 `this.xxx`
- **仓库状态被别的页面改了**：单例，全局唯一，注意清理
- **刷新后数据没了**：没做持久化
- **两个 store 相互调用报循环**：在函数内部调用另一个 store，别写在模块顶层