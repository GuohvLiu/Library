import { createApp } from "vue";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/markdown.css";
import App from "./App.vue";
import { router } from "./router";

createApp(App).use(router).mount("#app");

// 开发环境不装 Service Worker，否则改了代码还会被旧缓存挡住
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // 注册失败不影响阅读，只是没有离线能力
    });
  });
}
