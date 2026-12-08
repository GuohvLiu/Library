<script setup lang="ts">
defineProps<{ name: string; badge?: string }>();
</script>

<template>
  <div class="head">
    <span class="head__icon"><slot name="icon" /></span>
    <span class="head__name">{{ name }}</span>
    <span v-if="badge" class="head__badge">{{ badge }}</span>
  </div>
</template>

<style scoped lang="less">
.head {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 14px;
}

.head__icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background-color: var(--lib-color-primary-soft);
  color: var(--lib-color-primary);

  :slotted(svg) {
    width: 19px;
    height: 19px;
  }
}

.head__name {
  font-size: 15px;
  font-weight: 620;
  letter-spacing: -0.01em;
}

.head__badge {
  margin-left: auto;
  padding: 2px 7px;
  border-radius: 5px;
  background-color: var(--lib-color-primary-soft);
  color: var(--lib-color-primary);
  font-size: 11px;
}
</style>
