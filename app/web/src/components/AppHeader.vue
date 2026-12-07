<script setup lang="ts">
import { computed } from "vue";
import { RouterLink } from "vue-router";
import BrandMark from "./BrandMark.vue";
import { useSearch } from "../composables/useSearch";
import { useTheme } from "../composables/useTheme";

const { mode, toggle } = useTheme();
const { openSearch } = useSearch();
const isDark = computed(() => mode.value === "dark");
</script>

<template>
  <header class="header">
    <RouterLink class="header__brand" to="/">
      <span class="header__mark"><BrandMark /></span>
      <span class="header__word">library</span>
    </RouterLink>

    <nav class="header__nav">
      <RouterLink class="header__link" to="/">我的书架</RouterLink>
    </nav>

    <span class="header__gap" />

    <button class="header__search" type="button" @click="openSearch()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
        <circle cx="11" cy="11" r="6.4" />
        <path d="M16 16l4 4" />
      </svg>
      <span class="header__search-text">搜索</span>
      <kbd>/</kbd>
    </button>

    <button class="header__icon" type="button" :aria-label="isDark ? '切换到浅色' : '切换到深色'" @click="toggle">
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

  &.router-link-exact-active {
    color: var(--lib-color-text);
    font-weight: 550;
  }
}

.header__gap {
  flex: 1;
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

// 窄屏只留一个放大镜，键位提示省掉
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
