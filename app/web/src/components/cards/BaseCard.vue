<script setup lang="ts">
import { RouterLink } from "vue-router";

defineProps<{ to: string }>();
</script>

<template>
  <RouterLink class="card" :to="to">
    <slot />
  </RouterLink>
</template>

<style scoped lang="less">
// 卡片只有这层壳归这里：边框、圆角、内边距、hover 抬升
.card {
  display: flex;
  flex-direction: column;
  padding: 20px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-panel);
  transition:
    border-color 0.18s,
    box-shadow 0.18s,
    transform 0.18s;

  &:hover {
    border-color: var(--lib-color-line-strong);
    box-shadow: var(--lib-shadow-card);
    transform: translateY(-1px);
  }
}

// 箭头在脚注组件里，悬停效果只有父级知道，从这边往下带
.card:hover :deep(.card__arrow) {
  color: var(--lib-color-primary);
  transform: translateX(3px);
}
</style>
