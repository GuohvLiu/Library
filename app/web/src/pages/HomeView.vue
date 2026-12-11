<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { loadNotesIndex } from "../api/notes";
import { loadTreasureIndex } from "../api/treasure";
import BookCard from "../components/cards/BookCard.vue";
import CategoryCard from "../components/cards/CategoryCard.vue";
import HeroBlock from "../components/HeroBlock.vue";
import SectionHead from "../components/SectionHead.vue";
import { site } from "../config/site";
import { text } from "../config/text";
import type { NotesIndex, TreasureIndex } from "../types/content";
import { monthDay } from "../utils/date";
import { setPageMeta } from "../utils/meta";

const route = useRoute();
const isTreasure = computed(() => route.path.startsWith("/treasure"));

const notesIndex = ref<NotesIndex | null>(null);
const treasureIndex = ref<TreasureIndex | null>(null);
const error = ref("");

const chapterTotal = computed(() => (notesIndex.value?.projects ?? []).reduce((sum, item) => sum + item.chapters, 0));

const resourceTotal = computed(() =>
  (treasureIndex.value?.categories ?? []).reduce((sum, item) => sum + item.count, 0)
);

const stats = computed(() => {
  const since = { value: site.since, label: text.home.stats.since };

  return isTreasure.value
    ? [
        { value: String(treasureIndex.value?.categories.length ?? 0), label: text.home.stats.categories },
        { value: String(resourceTotal.value), label: text.home.stats.resources },
        since
      ]
    : [
        { value: String(notesIndex.value?.projects.length ?? 0), label: text.home.stats.books },
        { value: String(chapterTotal.value), label: text.home.stats.chapters },
        since
      ];
});

const points = computed(() => (isTreasure.value ? resourceTotal.value : chapterTotal.value));

// 两个页签最近更新共用一段列表，取哪棵树跟着页签走
const updates = computed(() => (isTreasure.value ? treasureIndex.value?.updates : notesIndex.value?.updates) ?? []);

// 进哪个页签取哪棵树，取过的留在 ref 里，来回切不重复请求
watch(
  isTreasure,
  async (value) => {
    error.value = "";

    try {
      if (value) {
        treasureIndex.value = treasureIndex.value ?? (await loadTreasureIndex());
        setPageMeta(`${text.treasure.name} · ${site.name}`, site.metaDescription);
        return;
      }

      notesIndex.value = notesIndex.value ?? (await loadNotesIndex());
      setPageMeta(`${site.wordmark} · ${site.name}`, site.metaDescription);
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : text.common.readFailed;
    }
  },
  { immediate: true }
);
</script>

<template>
  <HeroBlock
    :eyebrow="text.home.hero.eyebrow"
    :title="text.home.hero.title"
    :desc="text.home.hero.desc"
    :stats="stats"
    :points="points"
  />

  <section v-if="isTreasure" class="section">
    <SectionHead
      :title="text.home.section.treasure"
      :meta="text.home.meta.categories(treasureIndex?.categories.length ?? 0)"
    />
    <p v-if="error" class="section__error">{{ error }}</p>
    <div v-else class="grid">
      <CategoryCard v-for="item in treasureIndex?.categories ?? []" :key="item.id" :category="item" />
    </div>
  </section>

  <section v-else id="projects" class="section">
    <SectionHead :title="text.home.section.notes" :meta="text.home.meta.books(notesIndex?.projects.length ?? 0)" />
    <p v-if="error" class="section__error">{{ error }}</p>
    <div v-else class="grid">
      <BookCard v-for="item in notesIndex?.projects ?? []" :key="item.id" :project="item" />
    </div>
  </section>

  <section class="section">
    <SectionHead :title="text.home.section.updates" :meta="text.home.meta.updates(updates.length)" />
    <div v-if="updates.length" class="rows">
      <RouterLink v-for="item in updates" :key="item.href" class="row" :to="item.href">
        <span class="row__date">{{ monthDay(item.date) }}</span>
        <span class="row__title">{{ item.title }}</span>
        <span class="row__project">{{ item.project }}</span>
      </RouterLink>
    </div>
    <p v-else class="section__error">{{ text.home.empty }}</p>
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
