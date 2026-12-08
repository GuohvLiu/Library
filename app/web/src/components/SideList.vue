<script setup lang="ts">
import { RouterLink } from "vue-router";

defineProps<{
  label: string;
  items: { to: string; label: string; active: boolean }[];
}>();
</script>

<template>
  <aside class="side">
    <p class="side__label">{{ label }}</p>
    <RouterLink
      v-for="item in items"
      :key="item.to"
      class="side__item"
      :class="{ 'is-active': item.active }"
      :to="item.to"
    >
      {{ item.label }}
    </RouterLink>
  </aside>
</template>

<style scoped lang="less">
.side {
  position: sticky;
  top: calc(var(--lib-header-height) + 24px);
}

.side__label {
  margin-bottom: 8px;
  color: var(--lib-color-text-muted);
  font-size: 11px;
}

.side__item {
  display: block;
  overflow: hidden;
  padding: 6px 8px 6px 10px;
  border-left: 2px solid transparent;
  border-radius: 0 6px 6px 0;
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  line-height: 1.55;
  white-space: nowrap;
  text-overflow: ellipsis;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }

  &.is-active {
    border-left-color: var(--lib-color-primary);
    background-color: var(--lib-color-primary-soft);
    color: var(--lib-color-primary);
  }
}
</style>
