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
      <PageHead>
        <template #title>
          <span v-if="book">{{ book.name }}</span>
          <SkeletonBlock v-else w="280px" h="32px" />
          <StatusPill v-if="book" :status="book.status" />
        </template>
        <template v-if="book" #summary>{{ book.summary }}</template>
        <template v-if="book" #meta>
          {{ text.book.meta(book.volumes.length, book.chapters) }}
        </template>
      </PageHead>

      <p v-if="error" class="book__error">{{ error }}</p>

      <nav v-else-if="book" class="book__volumes">
        <section v-for="volume in book.volumes" :key="volume.order" class="volume">
          <h2 class="volume__title">{{ volume.title }}</h2>
          <ul class="volume__list">
            <li v-for="chapter in volume.chapters" :key="chapter.order">
              <RouterLink class="volume__link" :to="`/${book.id}/${volume.order}/${chapter.order}`">
                <span class="volume__order">{{ chapter.order }}</span>
                <span class="volume__name">{{ chapter.title }}</span>
              </RouterLink>
            </li>
          </ul>
        </section>
      </nav>

      <div v-else class="book__skeleton">
        <SkeletonBlock v-for="n in 5" :key="n" :w="n % 3 === 0 ? '58%' : '76%'" h="16px" />
      </div>

      <RouterLink class="book__back" to="/">{{ text.common.home }}</RouterLink>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { hasProject, loadBook } from "../api/notes";
import PageHead from "../components/PageHead.vue";
import SkeletonBlock from "../components/SkeletonBlock.vue";
import StatusPill from "../components/StatusPill.vue";
import { site } from "../config/site";
import { text } from "../config/text";
import { useSearch } from "../composables/useSearch";
import { setPageMeta } from "../utils/meta";
import type { Book } from "../types/content";

const props = defineProps<{ project: string }>();

const { openSearch } = useSearch();

const book = ref<Book | null>(null);
const error = ref("");
const missing = ref(false);

onMounted(async () => {
  setPageMeta(site.name);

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

.book__skeleton {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-top: 40px;
}

.book__desc {
  max-width: 34em;
  margin-top: 12px;
  color: var(--lib-color-text-secondary);
  line-height: 1.75;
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
  margin-top: 32px;
}

.volume + .volume {
  margin-top: 36px;
}

.volume__title {
  padding-bottom: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--lib-color-text-secondary);
}

// 章多，铺成格子，一屏能看完，别一路往下拉
.volume__list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.volume__link {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-sm);
  font-size: 14px;
  transition:
    border-color 0.15s,
    background-color 0.15s;

  &:hover {
    border-color: var(--lib-color-primary-line);
    background-color: var(--lib-color-bg-soft);
  }
}

.volume__order {
  flex: none;
  width: 14px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 11.5px;
}

.volume__name {
  color: var(--lib-color-text);
}

.book__back {
  display: inline-block;
  margin-top: 40px;
  color: var(--lib-color-primary);
  font-size: var(--lib-font-size-sm);
}

@media (max-width: 1100px) {
  .volume__list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .volume__list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .book {
    padding: 40px 16px 64px;
  }

  .book__title {
    font-size: 26px;
  }

  .book__volumes {
    margin-top: 24px;
  }

  // 窄屏一行放两个太挤，改成单列，格子也要够高才好点
  .volume__list {
    gap: 6px;
  }

  .volume__link {
    height: 46px;
  }
}

@media (max-width: 639px) {
  .volume__list {
    grid-template-columns: 1fr;
  }
}
</style>
