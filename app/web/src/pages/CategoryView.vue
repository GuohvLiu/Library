<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { loadCategory } from "../api/treasure";
import PageHead from "../components/PageHead.vue";
import ResourceRow from "../components/ResourceRow.vue";
import SkeletonBlock from "../components/SkeletonBlock.vue";
import StatusPill from "../components/StatusPill.vue";
import { text } from "../config/text";
import type { Category } from "../types/content";
import { setPageMeta } from "../utils/meta";

const props = defineProps<{ category: string }>();

const detail = ref<Category | null>(null);
const error = ref("");

onMounted(async () => {
  try {
    detail.value = await loadCategory(props.category);
    setPageMeta(`${detail.value.name} · ${text.treasure.name}`, detail.value.summary);
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : text.treasure.error.category;
    setPageMeta(text.treasure.title.missingCategory);
  }
});
</script>

<template>
  <section class="page">
    <nav class="crumb">
      <RouterLink to="/treasure">{{ text.treasure.name }}</RouterLink>
      <span class="crumb__sep">/</span>
      <span v-if="detail" class="crumb__text">{{ detail.name }}</span>
      <SkeletonBlock v-else w="58px" h="11px" />
    </nav>

    <template v-if="detail">
      <PageHead>
        <template #title>
          <span>{{ detail.name }}</span>
          <StatusPill :status="detail.status" />
        </template>
        <template #summary>{{ detail.summary }}</template>
        <template #meta>{{ text.treasure.meta(detail.resources.length) }}</template>
      </PageHead>

      <div class="list">
        <ResourceRow v-for="item in detail.resources" :key="item.order" :item="item" :category="detail.id" />
      </div>

      <p v-if="!detail.resources.length" class="page__empty">{{ text.treasure.empty }}</p>
    </template>

    <p v-else-if="error" class="page__error">
      {{ error }}
      <RouterLink class="page__link" to="/treasure">{{ text.treasure.back }}</RouterLink>
    </p>

    <div v-else class="skeleton">
      <SkeletonBlock w="180px" h="28px" />
      <SkeletonBlock w="46%" h="13px" />

      <div class="skeleton__list">
        <div v-for="n in 3" :key="n" class="skeleton__row">
          <SkeletonBlock w="150px" h="14px" />
          <span class="skeleton__gap" />
          <SkeletonBlock w="52px" h="10px" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="less">
.page {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 36px 28px 72px;
}

.crumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 16px;
  color: var(--lib-color-text-muted);
  font-size: 12px;

  a:hover {
    color: var(--lib-color-primary);
  }
}

.crumb__sep {
  opacity: 0.5;
}

.crumb__text {
  color: var(--lib-color-text-secondary);
}

// 列表只留每一行自己的下边线，顶部那条由标题区收尾，避免两条贴在一起
.list {
  margin-top: 26px;
}

.page__empty,
.page__error {
  margin-top: 22px;
  color: var(--lib-color-text-muted);
  font-size: 13.5px;
}

.page__link {
  margin-left: 8px;
  color: var(--lib-color-primary);
}

.skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skeleton__list {
  display: flex;
  flex-direction: column;
  margin-top: 18px;
}

.skeleton__row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 8px;
  border-bottom: 1px solid var(--lib-color-line);
}

.skeleton__gap {
  flex: 1;
}

@media (max-width: 767px) {
  .page {
    padding: 28px 16px 56px;
  }
}
</style>
