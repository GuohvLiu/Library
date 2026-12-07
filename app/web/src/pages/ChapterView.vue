<template>
  <article class="chapter">
    <p v-if="error" class="chapter__error">{{ error }}</p>

    <template v-else-if="article">
      <p class="chapter__crumb">
        <RouterLink class="chapter__crumb-book" :to="`/${project}`">{{ bookName }}</RouterLink>
        <span>·</span>
        <span>{{ article.updated }}</span>
      </p>
      <h1 class="chapter__title">{{ article.title }}</h1>
      <p class="chapter__summary">{{ article.summary }}</p>
      <div class="chapter__body md-body" v-html="article.html" />
    </template>
  </article>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { loadBook, loadChapter } from "../api/content";
import type { Chapter } from "../types/content";

const props = defineProps<{ project: string; volume: string; chapter: string }>();

const article = ref<Chapter | null>(null);
const bookName = ref("");
const error = ref("");

async function load() {
  error.value = "";
  article.value = null;

  try {
    const [chapter, book] = await Promise.all([
      loadChapter(props.project, props.volume, props.chapter),
      loadBook(props.project)
    ]);

    article.value = chapter;
    bookName.value = book.name;
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "这一章还没写";
  }
}

onMounted(load);
watch(() => [props.project, props.volume, props.chapter], load);
</script>

<style scoped lang="less">
.chapter {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 64px 28px 96px;
}

.chapter__crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 11.5px;
}

.chapter__crumb-book {
  color: var(--lib-color-text-secondary);
  transition: color 0.15s;

  &:hover {
    color: var(--lib-color-primary);
  }
}

.chapter__title {
  margin-top: 10px;
  font-size: 32px;
  font-weight: 680;
  letter-spacing: -0.02em;
}

.chapter__summary {
  max-width: 40em;
  margin-top: 12px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--lib-color-line);
  color: var(--lib-color-text-secondary);
  line-height: 1.75;
}

.chapter__body {
  max-width: 68ch;
  margin-top: 28px;
}

.chapter__error {
  margin-top: 28px;
  color: var(--lib-color-text-secondary);
}
</style>