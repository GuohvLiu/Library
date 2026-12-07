<template>
  <div class="not-found">
    <p class="not-found__code">404</p>
    <h1 class="not-found__title">这页不在书架上</h1>
    <p class="not-found__desc">链接可能被挪过位置。回到首页重新找一遍。</p>
    <RouterLink class="not-found__action" to="/">回到首页</RouterLink>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from "vue-router";
</script>

<style scoped lang="less">
.not-found {
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 14px;
  padding: 16vh 24px 96px;
  text-align: center;
}

.not-found__code {
  margin-bottom: 2px;
  color: var(--lib-color-primary-strong);
  font-family: var(--lib-font-mono);
  font-size: 56px;
  line-height: 1;
}

.not-found__title {
  font-size: var(--lib-font-size-xl);
  font-weight: 650;
  letter-spacing: -0.01em;
}

.not-found__desc {
  max-width: 20em;
  color: var(--lib-color-text-secondary);
  line-height: 1.8;
  text-wrap: pretty;
}

.not-found__action {
  display: inline-flex;
  align-items: center;
  height: 40px;
  margin-top: 10px;
  padding-inline: 20px;
  border-radius: var(--lib-radius-sm);
  background-color: var(--lib-color-primary);
  color: var(--lib-color-primary-contrast);
  font-size: var(--lib-font-size-sm);

  &:hover {
    background-color: var(--lib-color-primary-hover);
    color: var(--lib-color-primary-contrast);
  }
}
</style>
