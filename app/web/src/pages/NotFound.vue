<template>
  <div class="not-found">
    <p class="not-found__code">404</p>
    <h1 class="not-found__title">这页不在书架上</h1>
    <p class="not-found__desc">链接可能被挪过位置。搜一下书名或章节名，或者回到首页重新找一遍。</p>

    <div class="not-found__actions">
      <button class="not-found__action" type="button" @click="openSearch()">搜一下</button>
      <RouterLink class="not-found__action not-found__action--ghost" to="/">回到首页</RouterLink>
    </div>

    <p class="not-found__path">{{ route.fullPath }}</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { useSearch } from "../composables/useSearch";
import { setPageMeta } from "../utils/meta";

const route = useRoute();
const { openSearch } = useSearch();

onMounted(() => setPageMeta("页面不存在 · library"));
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
  max-width: 22em;
  color: var(--lib-color-text-secondary);
  line-height: 1.8;
  text-wrap: pretty;
}

.not-found__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 10px;
}

.not-found__action {
  display: inline-flex;
  align-items: center;
  height: 40px;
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

// 次要动作走描边，别和主按钮抢
.not-found__action--ghost {
  border: 1px solid var(--lib-color-line);
  background-color: transparent;
  color: var(--lib-color-text-secondary);

  &:hover {
    border-color: var(--lib-color-primary-line);
    background-color: transparent;
    color: var(--lib-color-text);
  }
}

.not-found__path {
  margin-top: 4px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 11.5px;
  word-break: break-all;
}
</style>