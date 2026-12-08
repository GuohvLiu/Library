import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";

// 站点身份只有一个来源，html、manifest、sw 都在构建时从这里取
const site = JSON.parse(readFileSync(new URL("./site.json", import.meta.url), "utf8"));
const swTemplate = readFileSync(new URL("./sw.template.js", import.meta.url), "utf8");

const manifestSource = `${JSON.stringify(
  {
    name: `${site.wordmark} · ${site.name}`,
    short_name: site.shortName,
    description: site.metaDescription,
    lang: site.lang,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: site.themeColor.light,
    theme_color: site.themeColor.brand,
    icons: [
      { src: "/icons/app-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  },
  null,
  2
)}\n`;

const swSource = swTemplate
  .replaceAll("%SW_VERSION%", site.serviceWorker.version)
  .replaceAll("%SW_OFFLINE%", site.serviceWorker.offlineText);

const fillIndex = (html: string) =>
  html
    .replaceAll("%SITE_LANG%", site.lang)
    .replaceAll("%SITE_NAME%", site.name)
    .replaceAll("%SITE_TITLE%", site.wordmark)
    .replaceAll("%SITE_DESC%", site.metaDescription)
    .replaceAll("%THEME_KEY%", site.themeStorageKey)
    .replaceAll("%THEME_LIGHT%", site.themeColor.light)
    .replaceAll("%THEME_DARK%", site.themeColor.dark);

// public 里不再留 manifest 和 sw，这两个文件按 site.json 生成
function siteFiles(): Plugin {
  return {
    name: "library:site-files",
    transformIndexHtml: (html) => fillIndex(html),
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.startsWith("/manifest.webmanifest")) {
          response.setHeader("content-type", "application/manifest+json");
          response.end(manifestSource);
          return;
        }

        next();
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "manifest.webmanifest", source: manifestSource });
      this.emitFile({ type: "asset", fileName: "sw.js", source: swSource });
    }
  };
}

export default defineConfig({
  plugins: [vue(), siteFiles()],
  build: {
    outDir: "dist",
    emptyOutDir: true
  },
  server: {
    // /api 归 api-worker，现在只有 /api/health，位置先留着给后续接口
    proxy: {
      "/api": "http://127.0.0.1:8787"
    }
  }
});