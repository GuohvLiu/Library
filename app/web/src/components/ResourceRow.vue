<script setup lang="ts">
import { RouterLink } from "vue-router";
import { text } from "../config/text";
import { LINK_STATUS } from "../constants/status";
import type { ResourceItem } from "../types/content";

defineProps<{ item: ResourceItem; category: string }>();

// 文件夹没有格式，用同一个位置写一个词，行宽不会跳
const kindText = (item: ResourceItem) => (item.kind === "folder" ? text.pan.folder : item.format);
</script>

<template>
  <RouterLink class="res" :to="`/treasure/${category}/${item.order}`">
    <span class="res__body">
      <span class="res__line">
        <span class="res__name">{{ item.title }}</span>
        <span v-if="kindText(item)" class="res__meta">{{ kindText(item) }}</span>
        <span v-if="item.size" class="res__meta">{{ item.size }}</span>
        <span class="res__code">{{ item.panCode }}</span>
        <span v-if="item.linkStatus === 'dead'" class="res__status">{{ LINK_STATUS.dead.label }}</span>
      </span>
      <span v-if="item.summary" class="res__note">{{ item.summary }}</span>
    </span>

    <span class="res__go">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5 12h13M13 6l6 6-6 6" />
      </svg>
    </span>
  </RouterLink>
</template>

<style scoped lang="less">
.res {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 8px;
  border-bottom: 1px solid var(--lib-color-line);
  transition: background-color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
  }
}

.res__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.res__line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.res__name {
  overflow: hidden;
  font-size: 14px;
  font-weight: 550;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.res__note {
  overflow: hidden;
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

// 格式和大小只是帮着认东西，字号压到最小，别跟书名抢
.res__meta {
  flex: none;
  color: var(--lib-color-text-muted);
  font-size: 10.5px;
}

.res__code {
  flex: none;
  padding: 1px 6px;
  border: 1px solid var(--lib-color-line);
  border-radius: 5px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 10.5px;
}

// 失效的那条在列表里就标出来，读者不用点进去才发现
.res__status {
  flex: none;
  padding: 1px 6px;
  border-radius: 5px;
  background-color: var(--lib-color-warn-soft);
  color: var(--lib-color-warn);
  font-size: 10.5px;
}

.res__go {
  flex: none;
  color: var(--lib-color-text-muted);

  svg {
    width: 15px;
    height: 15px;
  }
}

.res:hover .res__go {
  color: var(--lib-color-primary);
}
</style>
