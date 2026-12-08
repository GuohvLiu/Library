<script setup lang="ts">
defineProps<{ title: string; meta?: string }>();
</script>

<template>
  <div class="head">
    <h2 class="head__title">{{ title }}</h2>
    <span v-if="meta" class="head__meta">{{ meta }}</span>
  </div>
</template>

<style scoped lang="less">
.head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}

.head__title {
  font-size: 15px;
  font-weight: 600;
}

.head__meta {
  color: var(--lib-color-text-muted);
  font-size: 12px;
}
</style>
