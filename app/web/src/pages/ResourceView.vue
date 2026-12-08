<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { loadCategory, loadResource } from "../api/treasure";
import PanCard from "../components/PanCard.vue";
import SideList from "../components/SideList.vue";
import { text } from "../config/text";
import type { Category, Resource } from "../types/content";
import { setPageMeta } from "../utils/meta";

const props = defineProps<{ category: string; resource: string }>();

const detail = ref<Resource | null>(null);
const around = ref<Category | null>(null);
const error = ref("");

const sideItems = computed(() =>
  (around.value?.resources ?? []).map((item) => ({
    to: `/treasure/${props.category}/${item.order}`,
    label: item.title,
    active: String(item.order) === props.resource
  }))
);

// 同一分类里换资源不会重建组件，只能盯着两个参数一起看
watch(
  () => [props.category, props.resource],
  async () => {
    error.value = "";

    try {
      const [category, resource] = await Promise.all([
        loadCategory(props.category),
        loadResource(props.category, props.resource)
      ]);

      around.value = category;
      detail.value = resource;
      setPageMeta(`${resource.title} · ${category.name}`, resource.summary);
    } catch (cause) {
      detail.value = null;
      error.value = cause instanceof Error ? cause.message : text.treasure.error.resource;
      setPageMeta(text.treasure.title.missingResource);
    }
  },
  { immediate: true }
);
</script>

<template>
  <section class="page">
    <div class="layout">
      <SideList v-if="around" class="layout__side" :label="around.name" :items="sideItems" />

      <div class="layout__main">
        <nav class="crumb">
          <RouterLink to="/treasure">{{ text.treasure.name }}</RouterLink>
          <span class="crumb__sep">/</span>
          <RouterLink :to="`/treasure/${category}`">{{ around?.name ?? "…" }}</RouterLink>
        </nav>

        <template v-if="detail">
          <h1 class="page__title">{{ detail.title }}</h1>
          <p class="page__desc">{{ detail.summary }}</p>

          <PanCard :resource="detail" :status="detail.linkStatus" />

          <div v-if="detail.html" class="md-body page__body" v-html="detail.html" />
        </template>

        <p v-else-if="error" class="page__error">
          {{ error }}
          <RouterLink class="page__link" to="/treasure">{{ text.treasure.back }}</RouterLink>
        </p>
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

.layout {
  display: grid;
  grid-template-columns: 208px minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}

.crumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  color: var(--lib-color-text-muted);
  font-size: 12px;

  a:hover {
    color: var(--lib-color-primary);
  }
}

.crumb__sep {
  opacity: 0.5;
}

.page__title {
  font-size: 26px;
  font-weight: 660;
  letter-spacing: -0.02em;
}

.page__desc {
  max-width: 34em;
  margin-top: 8px;
  color: var(--lib-color-text-secondary);
  font-size: 13.5px;
  line-height: 1.75;
}

.page__body {
  max-width: 43rem;
  margin-top: 24px;
}

.page__error {
  color: var(--lib-color-text-muted);
  font-size: 13.5px;
}

.page__link {
  margin-left: 8px;
  color: var(--lib-color-primary);
}

@media (max-width: 1023px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .layout__side {
    display: none;
  }
}

@media (max-width: 767px) {
  .page {
    padding: 28px 16px 56px;
  }
}
</style>
