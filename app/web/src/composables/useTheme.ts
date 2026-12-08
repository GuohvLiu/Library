import { ref } from "vue";
import { site } from "../config/site";

export type ThemeMode = "light" | "dark";

// 键名在 site.json 里，index.html 的预置脚本也是同一个，改一处两边都跟着变
const STORAGE_KEY = site.themeStorageKey;

function read(): ThemeMode {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const mode = ref<ThemeMode>(read());

function apply(next: ThemeMode) {
  mode.value = next;
  document.documentElement.dataset.theme = next;
  localStorage.setItem(STORAGE_KEY, next);
}

export function useTheme() {
  return {
    mode,
    apply,
    toggle: () => apply(mode.value === "dark" ? "light" : "dark")
  };
}
