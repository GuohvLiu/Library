<script setup lang="ts">
defineProps<{ items: string[] }>();
</script>

<template>
  <div class="foot">
    <template v-for="(item, index) in items" :key="item">
      <span v-if="index" class="foot__dot">·</span>
      <span>{{ item }}</span>
    </template>
    <span class="card__arrow">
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
  </div>
</template>

<style scoped lang="less">
.foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--lib-color-line);
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.foot__dot {
  opacity: 0.6;
}

.card__arrow {
  display: block;
  margin-left: auto;
  transition:
    transform 0.18s,
    color 0.18s;

  svg {
    width: 15px;
    height: 15px;
  }
}
</style>
