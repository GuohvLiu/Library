<template>
  <section class="book">
    <template v-if="missing">
      <header class="book__head">
        <p class="book__code">404</p>
        <h1 class="book__title">{{ text.book.missingTitle }}</h1>
        <p class="book__desc">{{ text.book.missingDesc(project) }}</p>
      </header>

      <div class="book__actions">
        <button class="book__action" type="button" @click="openSearch()">{{ text.common.search }}</button>
        <RouterLink class="book__action book__action--ghost" to="/">{{ text.common.home }}</RouterLink>
      </div>
    </template>

    <template v-else>
      <header class="book__head">
        <h1 class="book__title">{{ book ? book.name : text.common.loading }}</h1>
        <p v-if="book" class="book__desc">{{ book.summary }}</p>
        <p v-if="book" class="book__meta">{{ text.book.meta(book.chapters, bookStatusLabel(book.status)) }}</p>
      </header>

      <p v-if="error" class="book__error">{{ error }}</p>

      <nav v-else-if="book" class="book__volumes">
        <section v-for="volume in book.volumes" :key="volume.order" class="volume">
          <h2 class="volume__title">{{ volume.title }}</h2>
          <ul class="volume__list">
            <li v-for="chapter in volume.chapters" :key="chapter.order">
              <RouterLink class="volume__link" :to="`/${book.id}/${volume.order}/${chapter.order}`">
                <span class="volume__order">{{ chapter.order }}</span>
                <span class="volume__name">{{ chapter.title }}</span>
                <span class="volume__level">{{ chapter.level }}</span>
              </RouterLink>
            </li>
          </ul>
        </section>
      </nav>

      <RouterLink class="book__back" to="/">{{ text.common.home }}</RouterLink>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { hasProject, loadBook } from "../api/open";
import { site } from "../config/site";
import { text } from "../config/text";
import { bookStatusLabel } from "../constants/status";
import { useSearch } from "../composables/useSearch";
import { setPageMeta } from "../utils/meta";
import type { Book } from "../types/content";

const props = defineProps<{ project: string }>();

const { openSearch } = useSearch();

const book = ref<Book | null>(null);
const error = ref("");
const missing = ref(false);

onMounted(async () => {
  setPageMeta(text.book.title.loading);

  try {
    if (!(await hasProject(props.project))) {
      missing.value = true;
      setPageMeta(text.book.title.missing);
      return;
    }

    const loaded = await loadBook(props.project);
    book.value = loaded;
    setPageMeta(`${loaded.name} · ${site.name}`, loaded.summary);
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : text.common.readFailed;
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

.book__code {
  color: var(--lib-color-primary-strong);
  font-family: var(--lib-font-mono);
  font-size: 44px;
  line-height: 1;
}

.book__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
}

.book__action {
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

.book__action--ghost {
  border: 1px solid var(--lib-color-line);
  background-color: transparent;
  color: var(--lib-color-text-secondary);

  &:hover {
    border-color: var(--lib-color-primary-line);
    background-color: transparent;
    color: var(--lib-color-text);
  }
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

@media (max-width: 767px) {
  .book {
    padding: 40px 16px 64px;
  }

  .book__title {
    font-size: 26px;
  }

  .book__volumes {
    margin-top: 32px;
  }

  // 手机上一行要够高才好点
  .volume__link {
    gap: 10px;
    padding: 13px 8px;
    font-size: 14.5px;
  }
}
</style>
