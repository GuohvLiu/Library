import { ref } from "vue";

export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "lib-theme";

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
