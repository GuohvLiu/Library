<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { loadOpenIndex } from "../api/open";
import { loadTreasureIndex } from "../api/treasure";
import BookCard from "../components/cards/BookCard.vue";
import CategoryCard from "../components/cards/CategoryCard.vue";
import HeroBlock from "../components/HeroBlock.vue";
import SectionHead from "../components/SectionHead.vue";
import type { OpenIndex, TreasureIndex } from "../types/content";
import { setPageMeta } from "../utils/meta";

const route = useRoute();
const isTreasure = computed(() => route.path.startsWith("/treasure"));

const openIndex = ref<OpenIndex | null>(null);
const treasureIndex = ref<TreasureIndex | null>(null);
const error = ref("");

const chapterTotal = computed(() => (openIndex.value?.projects ?? []).reduce((sum, item) => sum + item.chapters, 0));

const resourceTotal = computed(() =>
  (treasureIndex.value?.categories ?? []).reduce((sum, item) => sum + item.count, 0)
);

// 两个页签共用这一段，文案只在这里改一次
const heroText = {
  eyebrow: "开源 · 免登录 · 全站可读",
  title: "Guohv 的图书馆",
  desc: "每个经验的积累都可以书写出一本厚重的书：先讲清楚为什么这么做，再给能跑起来的代码，最后留一个线上能点的演示。"
};

const stats = computed(() =>
  isTreasure.value
    ? [
        { value: String(treasureIndex.value?.categories.length ?? 0), label: "个分类" },
        { value: String(resourceTotal.value), label: "份资源" },
        { value: "12.07", label: "建站" }
      ]
    : [
        { value: String(openIndex.value?.projects.length ?? 0), label: "个经验" },
        { value: String(chapterTotal.value), label: "章成稿" },
        { value: "12.07", label: "建站" }
      ]
);

const points = computed(() => (isTreasure.value ? resourceTotal.value : chapterTotal.value));

// 两个页签最近更新共用一段列表，取哪棵树跟着页签走
const updates = computed(() => (isTreasure.value ? treasureIndex.value?.updates : openIndex.value?.updates) ?? []);

const dateText = (date: string) => {
  const [, month, day] = date.split("-");
  return month && day ? `${month}.${day}` : date;
};

// 进哪个页签取哪棵树，取过的留在 ref 里，来回切不重复请求
watch(
  isTreasure,
  async (value) => {
    error.value = "";

    try {
      if (value) {
        treasureIndex.value = treasureIndex.value ?? (await loadTreasureIndex());
        setPageMeta("珍藏图书馆 · Guohv 的图书馆", "按分类收好的一批资料，点进去拿网盘地址。");
        return;
      }

      openIndex.value = openIndex.value ?? (await loadOpenIndex());
      setPageMeta("library · Guohv 的图书馆", "Guohv 的图书馆：每个经验的积累都是文档、可跑示例和线上演示。");
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : "内容读取失败";
    }
  },
  { immediate: true }
);
</script>

<template>
  <HeroBlock
    :eyebrow="heroText.eyebrow"
    :title="heroText.title"
    :desc="heroText.desc"
    :stats="stats"
    :points="points"
  />

  <section v-if="isTreasure" class="section">
    <SectionHead title="珍藏图书馆" :meta="`${treasureIndex?.categories.length ?? 0} 个分类`" />
    <p v-if="error" class="section__error">{{ error }}</p>
    <div v-else class="grid">
      <CategoryCard v-for="item in treasureIndex?.categories ?? []" :key="item.id" :category="item" />
    </div>
  </section>

  <section v-else id="projects" class="section">
    <SectionHead title="开放图书馆" :meta="`${openIndex?.projects.length ?? 0} 个连载中`" />
    <p v-if="error" class="section__error">{{ error }}</p>
    <div v-else class="grid">
      <BookCard v-for="item in openIndex?.projects ?? []" :key="item.id" :project="item" />
    </div>
  </section>

  <section class="section">
    <SectionHead title="最近更新" :meta="`${updates.length} 条`" />
    <div v-if="updates.length" class="rows">
      <RouterLink v-for="item in updates" :key="item.href" class="row" :to="item.href">
        <span class="row__date">{{ dateText(item.date) }}</span>
        <span class="row__title">{{ item.title }}</span>
        <span class="row__project">{{ item.project }}</span>
      </RouterLink>
    </div>
    <p v-else class="section__error">还没有收录，等第一条进门。</p>
  </section>
</template>

<style scoped lang="less">
.section {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 0 28px 56px;
}

.section__error {
  color: var(--lib-color-text-secondary);
  font-size: 13.5px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.rows {
  border-top: 1px solid var(--lib-color-line);
}

.row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 8px;
  border-bottom: 1px solid var(--lib-color-line);
  font-size: 13.5px;
  transition: background-color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
  }
}

.row__date {
  flex: none;
  width: 42px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 11.5px;
}

.row__title {
  overflow: hidden;
  color: var(--lib-color-text-secondary);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.row__project {
  flex: none;
  margin-left: auto;
  padding: 1px 6px;
  border: 1px solid var(--lib-color-line);
  border-radius: 5px;
  color: var(--lib-color-text-muted);
  font-size: 11px;
}

@media (max-width: 1023px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 767px) {
  .section {
    padding: 0 16px 40px;
  }

  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
