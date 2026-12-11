---
title: Vuex 入门
summary: state、getters、mutations、actions 四件套，以及那一堆 map 辅助函数
updated: 2026-12-10
---

:::lead
Vuex 是 Vue 2 时代的标准答案；现在新项目用 Pinia，但存量项目还得看懂它
:::

## 四件套

```text
state       数据本身
getters     派生数据，相当于 computed
mutations   同步改 state 的方法
actions     处理异步，处理完再调 mutation
```

为什么要分成 mutations 和 actions 两条路？因为 Vuex 想让**所有状态变化都可追踪**：只有 mutation 能改 state，而每个 mutation 调用都会被 devtools 记录下来。

## 建一个仓库

```js
// store/index.js
import Vue from "vue";
import Vuex from "vuex";

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    count: 0,
    user: null,
  },
  getters: {
    double(state) {
      return state.count * 2;
    },
    isLogin: (state) => !!state.user,
  },
  mutations: {
    SET_COUNT(state, n) {
      state.count = n;
    },
    SET_USER(state, user) {
      state.user = user;
    },
  },
  actions: {
    async login({ commit }, form) {
      const user = await api.login(form);
      commit("SET_USER", user);
    },
  },
});
```

```js
// main.js
import store from "./store";

new Vue({
  store,
  render: (h) => h(App),
}).$mount("#app");
```

## state

```js
this.$store.state.count;
```

模板里：

```html
<p>{{ $store.state.count }}</p>
```

直接读能用，但组件和 store 耦合太紧。后面用 `mapState` 或者 `computed` 包一层。

## getters

```js
this.$store.getters.double;
```

带参数的形式：

```js
getters: {
  bookById: (state) => (id) => state.books.find((b) => b.id === id),
}
```

```js
this.$store.getters.bookById(1);
```

注意这是用函数返回函数，不是 getters 支持传参。

## mutations

```js
this.$store.commit("SET_COUNT", 10);
```

也可以对象形式：

```js
this.$store.commit({
  type: "SET_COUNT",
  n: 10,
});
```

**mutation 必须是同步的**。里面写 `setTimeout` 或者 `await`，devtools 会记录成一团乱麻，因为它拿不到变更后的状态。

命名习惯上全大写（`SET_COUNT`），一眼能看出是 mutation。

## actions

```js
this.$store.dispatch("login", form);
```

```js
actions: {
  async fetchList({ commit, state, dispatch, rootState }, params) {
    const data = await api.list(params);
    commit("SET_LIST", data);
  },
}
```

第一个参数是上下文对象，能拿到 `commit`、`state`、`dispatch`，模块里还能拿 `rootState`。

**异步一律放 action。** 里面做什么都行，最后通过 `commit` 落到 mutation。

## 那一堆 map 函数

每次写 `this.$store.state.xxx` 太啰嗦，辅助函数能把它映射成组件的属性或方法：

```js
import { mapState, mapGetters, mapMutations, mapActions } from "vuex";

export default {
  computed: {
    ...mapState(["count", "user"]),
    ...mapGetters(["double", "isLogin"]),

    // 改名
    ...mapState({ cnt: "count" }),

    // 和本地计算混用
    local() {
      return this.count + 1;
    },
  },
  methods: {
    ...mapMutations(["SET_COUNT"]),
    ...mapActions(["login"]),
  },
};
```

用的时候就像本地属性：

```html
<p>{{ count }} {{ double }}</p>
<button @click="SET_COUNT(10)">设成十</button>
```

`mapMutations` 和 `mapActions` 映射出来的是方法，调用时传参即可。

## 模块拆分

一个 `store/index.js` 写到几百行就没法看了。Vuex 支持拆模块：

```js
// store/modules/user.js
export default {
  namespaced: true,
  state: () => ({ info: null }),
  mutations: {
    SET_INFO(state, v) {
      state.info = v;
    },
  },
  actions: {
    async load({ commit }) {
      commit("SET_INFO", await api.me());
    },
  },
};
```

```js
// store/index.js
import user from "./modules/user";
import book from "./modules/book";

export default new Vuex.Store({
  modules: { user, book },
});
```

`namespaced: true` 之后，访问要带模块名：

```js
this.$store.state.user.info;
this.$store.commit("user/SET_INFO", v);
this.$store.dispatch("user/load");
```

辅助函数也要带：

```js
...mapState("user", ["info"]),
...mapActions("user", ["load"]),
```

**忘了 `namespaced: true` 会怎样**：所有模块的 mutation 名混在一个命名空间里，两个模块都有 `SET_INFO` 就互相覆盖。

## 怎么知道它出错了

- **`this.$store is undefined`**：`main.js` 里没 `new Vue({ store })`
- **mutation 里改了没用**：拼错类型名，Vuex 不会报错，只是什么都不发生
- **devtools 里状态对不上**：mutation 里写了异步
- **模块的 state 拿不到**：忘了 `namespaced`，或者访问路径没带模块名
- **`mapState` 报 undefined**：state 里没这个字段，或者模块名写错
- **两个模块互相干扰**：状态里用了同一个字段名且没命名空间
