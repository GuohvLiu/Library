<template>
  <section class="book">
    <h1 class="book__title">CloudShelf</h1>
    <p class="book__desc">这本书正在写，第一章还没上架。目录结构和写作进度在阶段 2 填进来。</p>
    <RouterLink class="book__back" to="/">回门户</RouterLink>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from "vue-router";
</script>

<style scoped lang="less">
.book {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 96px 28px;
}

.book__title {
  font-size: 32px;
  font-weight: 680;
  letter-spacing: -0.02em;
}

.book__desc {
  max-width: 32em;
  margin-top: 12px;
  color: var(--lib-color-text-secondary);
}

.book__back {
  display: inline-block;
  margin-top: 24px;
  color: var(--lib-color-primary);
  font-size: var(--lib-font-size-sm);
}
</style>
