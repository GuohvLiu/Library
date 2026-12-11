<script setup lang="ts">
import StatusPill from "../StatusPill.vue";

defineProps<{ name: string; status?: string }>();
</script>

<template>
  <div class="head">
    <span class="head__icon"><slot name="icon" /></span>
    <span class="head__name">{{ name }}</span>
    <span v-if="status" class="head__status"><StatusPill :status="status" /></span>
  </div>
</template>

<style scoped lang="less">
.head {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-bottom: 14px;
}

.head__icon {
  display: grid;
  place-items: center;
  margin-top: 1px;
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
  flex: 1;
  min-width: 0;
  font-size: 15px;
  font-weight: 620;
  letter-spacing: -0.01em;
  line-height: 1.4;
  text-wrap: balance;
}

.head__status {
  display: inline-flex;
  flex: none;
  margin-top: 1px;
  margin-left: auto;
  padding-left: 8px;
}
</style>