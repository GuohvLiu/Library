<script setup lang="ts">
import BrandMark from "./BrandMark.vue";
import type { Tone } from "../constants/status";

// 标题区三件事：书名或分类名、一句话说明、下面一行状态。传了 tone 才画圆点
defineProps<{ tone?: Tone }>();
</script>

<template>
  <header class="head">
    <span class="head__mark"><BrandMark /></span>
    <div class="head__body">
      <h1 class="head__title"><slot name="title" /></h1>
      <p v-if="$slots.summary" class="head__summary"><slot name="summary" /></p>
      <p v-if="$slots.meta" class="head__meta" :data-tone="tone"><slot name="meta" /></p>
    </div>
  </header>
</template>

<style scoped lang="less">
.head {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding-bottom: 26px;
  border-bottom: 1px solid var(--lib-color-line);
}

.head__mark {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  padding: 10px;
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-primary);
  color: var(--lib-color-primary-contrast);
}

.head__body {
  flex: 1;
  min-width: 0;
}

.head__title {
  font-size: 32px;
  font-weight: 680;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.head__summary {
  // 有多少地方用多少，不设上限；摘要本身控制长度，别靠容器裁
  max-width: 100%;
  margin-top: 12px;
  color: var(--lib-color-text-secondary);
  font-size: 14.5px;
  line-height: 1.75;
}

.head__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  color: var(--lib-color-text-muted);
  font-size: 12px;

  &[data-tone]::before {
    content: "";
    flex: none;
    width: 5px;
    height: 5px;
    border-radius: 50%;
  }

  &[data-tone="ok"]::before {
    background-color: var(--lib-color-ok);
  }

  &[data-tone="primary"]::before {
    background-color: var(--lib-color-primary);
  }

  &[data-tone="muted"]::before {
    background-color: var(--lib-color-text-muted);
  }
}

@media (max-width: 767px) {
  .head {
    gap: 14px;
    padding-bottom: 20px;
  }

  .head__mark {
    width: 44px;
    height: 44px;
    padding: 8px;
  }

  .head__title {
    font-size: 26px;
  }
}
</style>