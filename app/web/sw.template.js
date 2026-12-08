// 手写的离线层：页面走网络优先，静态资源走缓存优先，内容数据两者兼顾
// 版本号与离线兜底句由 vite 配置从 site.json 填进来
const VERSION = "%SW_VERSION%";
const SHELL = `shell-${VERSION}`;
const CONTENT = `content-${VERSION}`;
const OFFLINE_TEXT = "%SW_OFFLINE%";

const SHELL_FILES = ["/", "/index.html", "/manifest.webmanifest", "/favicon.svg", "/icons/app-icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !key.endsWith(VERSION)).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 地址栏打开、按 F5 都算导航，拿到新的 index.html 就换掉旧壳
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, SHELL, "/index.html"));
    return;
  }

  // 章节正文和搜索索引：在线时每次都取最新，断网回落到上一次的
  if (url.pathname.startsWith("/content/")) {
    event.respondWith(networkFirst(request, CONTENT));
    return;
  }

  // 带哈希的产物不会变，命中就直接用
  if (
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/favicon.svg"
  ) {
    event.respondWith(cacheFirst(request, SHELL));
  }
});

async function networkFirst(request, cacheName, fallbackKey) {
  const cache = await caches.open(cacheName);

  try {
    const response = await fetch(request);
    const type = response.headers.get("content-type") ?? "";

    // 兜底页是 HTML，别让它混进内容缓存冒充 JSON
    const cacheable = cacheName === CONTENT ? type.includes("json") : response.ok;

    if (response.ok && cacheable) cache.put(fallbackKey ?? request, response.clone());
    return response;
  } catch {
    const hit = await cache.match(fallbackKey ?? request);
    if (hit) return hit;

    return new Response(OFFLINE_TEXT, {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;

  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}