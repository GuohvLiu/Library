<script setup lang="ts">
const { label, value, total, percent } = defineProps<{
  label: string
  value: string
  total: string
  percent: number
}>()
</script>

<template>
  <div class="meter">
    <span class="meter__label">{{ label }}</span>
    <p class="meter__value">
      {{ value }}<i>{{ total }}</i>
    </p>
    <div class="meter__track">
      <i class="meter__fill" :style="{ width: `${Math.min(percent, 100)}%` }" />
    </div>
  </div>
</template>

<style scoped lang="less">
.meter {
  padding: 16px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-panel);
}

.meter__label {
  color: var(--lib-color-text-muted);
  font-size: 12px;
}

.meter__value {
  margin-top: 9px;
  font-family: var(--lib-font-mono);
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.02em;

  i {
    margin-left: 4px;
    color: var(--lib-color-text-muted);
    font-size: 11.5px;
    font-style: normal;
    font-weight: 400;
  }
}

.meter__track {
  overflow: hidden;
  height: 4px;
  margin-top: 11px;
  border: 1px solid var(--lib-color-line);
  border-radius: 99px;
  background-color: var(--lib-color-bg-soft);
}

.meter__fill {
  display: block;
  height: 100%;
  border-radius: 99px;
  background-color: var(--lib-color-primary);
}
</style>
