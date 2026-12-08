<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { loadCategory } from "../api/treasure";
import ResourceRow from "../components/ResourceRow.vue";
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
      <span class="crumb__text">{{ detail?.name ?? "…" }}</span>
    </nav>

    <template v-if="detail">
      <h1 class="page__title">{{ detail.name }}</h1>
      <p class="page__desc">{{ detail.summary }}</p>

      <div class="list">
        <ResourceRow v-for="item in detail.resources" :key="item.order" :item="item" :category="detail.id" />
      </div>

      <p v-if="!detail.resources.length" class="page__empty">{{ text.treasure.empty }}</p>
    </template>

    <p v-else-if="error" class="page__error">
      {{ error }}
      <RouterLink class="page__link" to="/treasure">{{ text.treasure.back }}</RouterLink>
    </p>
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

.page__title {
  font-size: 26px;
  font-weight: 660;
  letter-spacing: -0.02em;
}

.page__desc {
  max-width: 36em;
  margin-top: 8px;
  color: var(--lib-color-text-secondary);
  font-size: 13.5px;
  line-height: 1.75;
}

.list {
  margin-top: 22px;
  border-top: 1px solid var(--lib-color-line);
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

@media (max-width: 767px) {
  .page {
    padding: 28px 16px 56px;
  }
}
</style>
