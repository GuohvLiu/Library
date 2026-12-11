<script setup lang="ts">
import { computed } from "vue";
import { bookStatusOf } from "../constants/status";

// 四种状态各自一个样子：完结打勾、连载呼吸点、整理虚线、收录带加号
const props = defineProps<{ status?: string }>();

const meta = computed(() => bookStatusOf(props.status));
</script>

<template>
  <span v-if="meta" class="pill" :data-tone="meta.tone">
    <svg v-if="meta.tone === 'done'" class="pill__mark" viewBox="0 0 10 10" aria-hidden="true">
      <path
        d="M2 5.3 4.1 7.3 8 3.1"
        fill="none"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="1.5"
      />
    </svg>

    <span v-else-if="meta.tone === 'live'" class="pill__dot" aria-hidden="true" />

    <svg v-else-if="meta.tone === 'collect'" class="pill__mark" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M5 2.2v5.6M2.2 5h5.6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.3" />
    </svg>

    {{ meta.label }}
  </span>
</template>

<style scoped lang="less">
.pill {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  height: 20px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  background-color: var(--lib-status-plain-bg);
  color: var(--lib-status-plain-fg);
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}

.pill__mark {
  flex: none;
  width: 9px;
  height: 9px;
}

// 完结：实心胶囊，前面一个勾
.pill[data-tone="done"] {
  border-radius: 999px;
  background-color: var(--lib-status-done-bg);
  color: var(--lib-status-done-fg);
}

// 连载：描边胶囊，前面一颗慢慢呼吸的点
.pill[data-tone="live"] {
  border-color: var(--lib-status-live-line);
  border-radius: 999px;
  background-color: transparent;
  color: var(--lib-status-live-fg);
}

.pill__dot {
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background-color: currentColor;
  animation: pill-breathe 2.6s ease-in-out infinite;
}

// 待整理：方角小牌，左边一道竖线，像还没拆封的书脊
.pill[data-tone="todo"] {
  border-radius: 3px;
  border-left: 2px solid var(--lib-status-todo-line);
  padding-left: 6px;
  background-color: var(--lib-status-todo-bg);
  color: var(--lib-status-todo-fg);
}

// 整理：虚线方框，像还没定稿的草稿
.pill[data-tone="wip"] {
  border-color: var(--lib-status-wip-line);
  border-radius: 5px;
  border-style: dashed;
  background-color: transparent;
  color: var(--lib-status-wip-fg);
}

// 收录：方角实底，前面一个加号，表示还在往里添
.pill[data-tone="collect"] {
  border-radius: 4px;
  background-color: var(--lib-status-collect-bg);
  color: var(--lib-status-collect-fg);
}

@keyframes pill-breathe {
  0%,
  100% {
    opacity: 0.3;
  }

  50% {
    opacity: 1;
  }
}

// 系统里关掉动效的人，别再让点闪
@media (prefers-reduced-motion: reduce) {
  .pill__dot {
    animation: none;
    opacity: 0.8;
  }
}
</style>