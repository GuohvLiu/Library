<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import BrandMark from "./BrandMark.vue";
import SupportEntry from "./SupportEntry.vue";
import { loadNotesIndex } from "../api/notes";
import { site } from "../config/site";
import { text } from "../config/text";
import { useSearch } from "../composables/useSearch";
import { useTheme } from "../composables/useTheme";
import type { ProjectCardData } from "../types/content";

const route = useRoute();
const { mode, toggle } = useTheme();
const { openSearch } = useSearch();
const isDark = computed(() => mode.value === "dark");
const isTreasure = computed(() => route.path.startsWith("/treasure"));

const menuOpen = ref(false);
const projects = ref<ProjectCardData[]>([]);
const actions = ref<HTMLElement | null>(null);

// 书单要等菜单第一次打开才取，首屏不为它多打一次请求
async function toggleMenu() {
  menuOpen.value = !menuOpen.value;
  if (!menuOpen.value || projects.value.length) return;
  // 窄屏菜单只放两个入口，书单不必取
  if (!window.matchMedia("(min-width: 768px)").matches) return;

  try {
    projects.value = (await loadNotesIndex()).projects;
  } catch {
    projects.value = [];
  }
}

// 点别处收起菜单，点在按钮和面板内部不算
function onPointerDown(event: PointerEvent) {
  if (!menuOpen.value) return;

  const target = event.target;
  if (target instanceof Node && actions.value?.contains(target)) return;

  menuOpen.value = false;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") menuOpen.value = false;
}

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false;
  }
);

onMounted(() => {
  document.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <header class="header">
    <RouterLink class="header__brand" to="/">
      <span class="header__mark"><BrandMark /></span>
      <span class="header__word">{{ site.wordmark }}</span>
    </RouterLink>

    <nav class="header__nav">
      <RouterLink class="header__link" :class="{ 'is-active': !isTreasure }" to="/">{{ text.header.tabs.notes }}</RouterLink>
      <RouterLink class="header__link" :class="{ 'is-active': isTreasure }" to="/treasure">{{
        text.header.tabs.treasure
      }}</RouterLink>
    </nav>

    <span class="header__gap" />

    <div ref="actions" class="header__actions">
      <button class="header__search" type="button" @click="openSearch()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
          <circle cx="11" cy="11" r="6.4" />
          <path d="M16 16l4 4" />
        </svg>
        <span class="header__search-text">{{ text.header.search }}</span>
        <kbd>{{ text.header.searchKey }}</kbd>
      </button>

      <SupportEntry />

      <button
        class="header__icon"
        type="button"
        :aria-label="isDark ? text.header.themeToLight : text.header.themeToDark"
        @click="toggle"
      >
        <svg
          v-if="isDark"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        >
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
        </svg>
        <svg
          v-else
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M20 13.5A8.2 8.2 0 0 1 10.5 4 8.5 8.5 0 1 0 20 13.5Z" />
        </svg>
      </button>

      <button
        class="header__icon header__menu"
        type="button"
        :aria-label="text.header.menu"
        :aria-expanded="menuOpen"
        @click="toggleMenu"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      <Transition name="sheet">
        <div v-if="menuOpen" class="sheet">
          <RouterLink class="sheet__link" to="/">{{ text.header.tabs.notes }}</RouterLink>
          <RouterLink class="sheet__link" to="/treasure">{{ text.header.tabs.treasure }}</RouterLink>

          <div class="sheet__extra">
            <p class="sheet__label">{{ text.header.shelf }}</p>
            <RouterLink v-for="item in projects" :key="item.id" class="sheet__link" :to="item.href">
              {{ item.name }}
              <span class="sheet__count">{{ text.header.chapters(item.chapters) }}</span>
            </RouterLink>

            <a class="sheet__link sheet__link--out" :href="site.links.repo" target="_blank" rel="noreferrer">
              {{ text.footer.links.github }}
            </a>
          </div>
        </div>
      </Transition>
    </div>
  </header>
</template>

<style scoped lang="less">
.header {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 10px;
  height: var(--lib-header-height);
  padding-inline: 28px;
  border-bottom: 1px solid var(--lib-color-line);
  background-color: color-mix(in srgb, var(--lib-color-bg) 86%, transparent);
  backdrop-filter: saturate(1.6) blur(14px);
}

.header__brand {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-right: 14px;
}

.header__mark {
  display: block;
  width: 21px;
  height: 21px;
  color: var(--lib-color-primary);
}

.header__word {
  font-size: 16px;
  font-weight: 650;
  line-height: 1;
  letter-spacing: -0.015em;
}

.header__nav {
  display: flex;
  align-items: center;
  gap: 2px;
}

.header__link {
  display: flex;
  align-items: center;
  height: 30px;
  padding-inline: 10px;
  border-radius: 7px;
  color: var(--lib-color-text-secondary);
  font-size: 13.5px;
  line-height: 1;
  transition:
    background-color 0.15s,
    color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }

  &.is-active {
    color: var(--lib-color-text);
    font-weight: 550;
  }
}

.header__gap {
  flex: 1;
}

.header__actions {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
}

// 桌面端导航是摊开的，菜单按钮只在窄屏出现
.header__icon.header__menu {
  display: none;
}

.sheet {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 50;
  width: 236px;
  padding: 8px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-panel);
  box-shadow: 0 18px 44px -22px rgba(10, 13, 18, 0.36);
}

.sheet__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 9px;
  border-radius: 7px;
  color: var(--lib-color-text-secondary);
  font-size: 13px;
  transition:
    background-color 0.15s,
    color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }

  &.router-link-exact-active {
    color: var(--lib-color-text);
    font-weight: 550;
  }
}

.sheet__label {
  margin: 8px 0 4px;
  padding-inline: 9px;
  color: var(--lib-color-text-muted);
  font-size: 11px;
}

.sheet__count {
  flex: none;
  color: var(--lib-color-text-muted);
  font-size: 11px;
}

.sheet-enter-active,
.sheet-leave-active {
  transition:
    opacity 0.16s ease,
    transform 0.16s ease;
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}

.header__search {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 8px 0 9px;
  border: 1px solid var(--lib-color-line);
  border-radius: 7px;
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  line-height: 1;
  transition:
    border-color 0.15s,
    color 0.15s;

  &:hover {
    border-color: var(--lib-color-primary-line);
    color: var(--lib-color-text-secondary);
  }

  svg {
    width: 14px;
    height: 14px;
  }

  kbd {
    padding: 1px 5px;
    border-radius: 4px;
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text-muted);
    font-family: var(--lib-font-mono);
    font-size: 10.5px;
  }
}

.header__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--lib-radius-sm);
  color: var(--lib-color-text-secondary);
  transition:
    background-color 0.15s,
    color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }

  svg {
    width: 17px;
    height: 17px;
  }
}

// 窄屏导航收进菜单，顶栏只留品牌、搜索、主题、菜单四个块
@media (max-width: 767px) {
  .header {
    gap: 8px;
  }

  .header__nav {
    display: none;
  }

  .header__icon.header__menu {
    display: grid;
  }

  // 手机上菜单只留两个入口，书单和外部链接不铺开
  .sheet__extra {
    display: none;
  }
}

// 再窄一档只留一个放大镜，键位提示省掉
@media (max-width: 640px) {
  .header {
    padding-inline: 16px;
  }

  .header__search {
    padding-inline: 7px;

    .header__search-text,
    kbd {
      display: none;
    }
  }
}
</style>
