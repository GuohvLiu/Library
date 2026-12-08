<script setup lang="ts">
defineProps<{ tags: string[] }>();
</script>

<template>
  <div v-if="tags.length" class="tags">
    <span v-for="tag in tags" :key="tag" class="tags__item">{{ tag }}</span>
  </div>
</template>

<style scoped lang="less">
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.tags__item {
  padding: 2px 6px;
  border: 1px solid var(--lib-color-line);
  border-radius: 5px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 10.5px;
}
</style>
