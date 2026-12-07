<template>
  <section class="book">
    <header class="book__head">
      <h1 class="book__title">{{ book ? book.name : "载入中" }}</h1>
      <p v-if="book" class="book__desc">{{ book.summary }}</p>
      <p v-if="book" class="book__meta">{{ book.chapters }} 章 · {{ book.status === "writing" ? "连载中" : "已完稿" }}</p>
    </header>

    <p v-if="error" class="book__error">{{ error }}</p>

    <nav v-else-if="book" class="book__volumes">
      <section v-for="volume in book.volumes" :key="volume.order" class="volume">
        <h2 class="volume__title">{{ volume.title }}</h2>
        <ul class="volume__list">
          <li v-for="chapter in volume.chapters" :key="chapter.order">
            <RouterLink
              class="volume__link"
              :to="`/${book.id}/${volume.order}/${chapter.order}`"
            >
              <span class="volume__order">{{ chapter.order }}</span>
              <span class="volume__name">{{ chapter.title }}</span>
              <span class="volume__level">{{ chapter.level }}</span>
            </RouterLink>
          </li>
        </ul>
      </section>
    </nav>

    <RouterLink class="book__back" to="/">回门户</RouterLink>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { loadBook } from "../api/content";
import type { Book } from "../types/content";

const props = defineProps<{ project: string }>();

const book = ref<Book | null>(null);
const error = ref("");

onMounted(async () => {
  try {
    book.value = await loadBook(props.project);
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "内容读取失败";
  }
});
</script>

<style scoped lang="less">
.book {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 72px 28px 96px;
}

.book__title {
  font-size: 34px;
  font-weight: 680;
  letter-spacing: -0.02em;
}

.book__desc {
  max-width: 34em;
  margin-top: 12px;
  color: var(--lib-color-text-secondary);
  line-height: 1.75;
}

.book__meta {
  margin-top: 10px;
  color: var(--lib-color-text-muted);
  font-size: 12px;
}

.book__error {
  margin-top: 28px;
  color: var(--lib-color-text-secondary);
}

.book__volumes {
  margin-top: 44px;
}

.volume + .volume {
  margin-top: 36px;
}

.volume__title {
  padding-bottom: 10px;
  border-bottom: 1px solid var(--lib-color-line);
  font-size: 13px;
  font-weight: 600;
  color: var(--lib-color-text-secondary);
}

.volume__list {
  display: flex;
  flex-direction: column;
}

.volume__link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 11px 8px;
  border-bottom: 1px solid var(--lib-color-line);
  font-size: 14px;
  transition: background-color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
  }
}

.volume__order {
  flex: none;
  width: 24px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 11.5px;
}

.volume__name {
  color: var(--lib-color-text);
}

.volume__level {
  flex: none;
  margin-left: auto;
  color: var(--lib-color-text-muted);
  font-size: 11px;
}

.book__back {
  display: inline-block;
  margin-top: 40px;
  color: var(--lib-color-primary);
  font-size: var(--lib-font-size-sm);
}
</style>