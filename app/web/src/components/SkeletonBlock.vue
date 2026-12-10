<script setup lang="ts">
// 数据没到之前先占住位置，页面不跳、也不出「载入中」这种字
withDefaults(defineProps<{ w?: string; h?: string }>(), {
  w: "100%",
  h: "14px",
});
</script>

<template>
  <span class="sk" :style="{ width: w, height: h }" aria-hidden="true" />
</template>

<style scoped lang="less">
.sk {
  display: block;
  border-radius: 5px;
  background: linear-gradient(
    90deg,
    var(--lib-color-bg-soft) 25%,
    var(--lib-color-line) 37%,
    var(--lib-color-bg-soft) 63%
  );
  background-size: 400% 100%;
  animation: sk-wave 1.4s ease infinite;
}

@keyframes sk-wave {
  from {
    background-position: 100% 50%;
  }

  to {
    background-position: 0 50%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sk {
    animation: none;
  }
}
</style>