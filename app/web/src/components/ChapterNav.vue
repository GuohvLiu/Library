<script setup lang="ts">
import { ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { text } from "../config/text";
import type { Book } from "../types/content";

const props = defineProps<{
  book: Book | null;
  project: string;
  volume: number;
  chapter: number;
}>();

const open = ref<number[]>([]);

// 换章时只展开当前卷，用户手点开的其余卷不动
watch(
  () => props.volume,
  (value) => {
    open.value = [value];
  },
  { immediate: true }
);

const isOpen = (order: number) => open.value.includes(order);

function toggle(order: number) {
  open.value = isOpen(order) ? open.value.filter((item) => item !== order) : [...open.value, order];
}
</script>

<template>
  <nav class="nav" :aria-label="text.chapter.navLabel">
    <div v-for="item in book?.volumes ?? []" :key="item.order" class="nav__volume">
      <button type="button" class="nav__volume-title" :data-open="isOpen(item.order)" @click="toggle(item.order)">
        <span>{{ item.title }}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <ul v-show="isOpen(item.order)" class="nav__list">
        <li v-for="entry in item.chapters" :key="entry.order">
          <RouterLink
            class="nav__link"
            :data-active="item.order === volume && entry.order === chapter"
            :to="`/${project}/${item.order}/${entry.order}`"
          >
            <span class="nav__order">{{ entry.order }}</span>
            <span>{{ entry.title }}</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </nav>
</template>

<style scoped lang="less">
.nav__volume + .nav__volume {
  margin-top: 4px;
}

.nav__volume-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 7px 8px;
  border-radius: 6px;
  color: var(--lib-color-text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  text-align: left;
  transition: background-color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
  }

  svg {
    width: 14px;
    height: 14px;
    transition: transform 0.18s;
  }

  &[data-open="true"] svg {
    transform: rotate(180deg);
  }
}

.nav__link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px 6px 10px;
  border-left: 2px solid transparent;
  border-radius: 0 6px 6px 0;
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  line-height: 1.55;
  transition:
    color 0.15s,
    background-color 0.15s,
    border-color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }

  &[data-active="true"] {
    border-left-color: var(--lib-color-primary);
    background-color: var(--lib-color-primary-soft);
    color: var(--lib-color-primary);
  }
}

.nav__order {
  flex: none;
  font-family: var(--lib-font-mono);
  font-size: 11px;
  opacity: 0.7;
}

// 抽屉里是手指点，行高放大一档
@media (max-width: 1023px) {
  .nav__volume-title {
    padding: 11px 8px;
    font-size: 13.5px;
  }

  .nav__link {
    padding: 10px 8px 10px 12px;
    font-size: 13.5px;
  }
}
</style>