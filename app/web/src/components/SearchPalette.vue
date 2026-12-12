<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { loadSearchSources } from "../api/search";
import { text } from "../config/text";
import { useSearch } from "../composables/useSearch";
import { lockScroll, unlockScroll } from "../composables/useScrollLock";
import type { SearchHit, SearchSource } from "../types/content";
import { searchDocs, splitByPhrase } from "../utils/search";

const router = useRouter();
const { isOpen, pendingKeyword, closeSearch } = useSearch();

const keyword = ref("");
const active = ref(0);
const loading = ref(false);
const error = ref("");
const sources = ref<SearchSource[]>([]);

const inputRef = ref<HTMLInputElement | null>(null);
const listRef = ref<HTMLElement | null>(null);

const hits = computed<SearchHit[]>(() => searchDocs(sources.value, keyword.value));

const parts = (text: string) => splitByPhrase(text, keyword.value);

const pathOf = (hit: SearchHit) => {
  if (hit.kind === "book") return text.search.path.book;
  return hit.scope === "notes" ? text.search.path.notes(hit.volume) : text.search.path.treasure;
};

const badgeOf = (hit: SearchHit) => {
  if (hit.kind === "book") return text.search.badge.book;
  return hit.scope === "treasure" ? text.search.badge.treasure : text.search.badge.notes;
};

async function ensureSources() {
  if (sources.value.length || loading.value) return;

  loading.value = true;
  error.value = "";

  try {
    sources.value = await loadSearchSources();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : text.search.error;
  } finally {
    loading.value = false;
  }
}

function go(hit: SearchHit) {
  router.push(hit.href);
  closeSearch();
}

function move(step: number) {
  if (!hits.value.length) return;
  const total = hits.value.length;
  active.value = (active.value + step + total) % total;
}

// 键盘选中项滚进可视区，靠列表里已有的 active 类定位，不必再存一份节点表
async function followActive() {
  await nextTick();
  listRef.value?.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
}

watch(isOpen, (value) => {
  if (value) {
    lockScroll();

    keyword.value = pendingKeyword.value;
    active.value = 0;
    ensureSources();

    nextTick(() => inputRef.value?.focus());
    return;
  }

  unlockScroll();
});

watch(keyword, () => {
  active.value = 0;
});

watch(active, followActive);

function onKeydown(event: KeyboardEvent) {
  const isCommand = event.metaKey || event.ctrlKey;

  if (isCommand && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (isOpen.value) closeSearch();
    else {
      pendingKeyword.value = "";
      isOpen.value = true;
    }
    return;
  }

  // 斜杠是最稳的入口：Ctrl K 会被浏览器抢去聚焦地址栏，页面拦不住
  const typing = (event.target as HTMLElement | null)?.closest("input, textarea, [contenteditable='true']");

  if (!isOpen.value && !typing && event.key === "/") {
    event.preventDefault();
    pendingKeyword.value = "";
    isOpen.value = true;
    return;
  }

  if (isOpen.value && event.key === "Escape") closeSearch();
}

onMounted(() => window.addEventListener("keydown", onKeydown));

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  unlockScroll();
});
</script>

<template>
  <Teleport to="body">
    <Transition name="palette">
      <div v-if="isOpen" class="palette" @click.self="closeSearch">
        <div class="palette__panel" role="dialog" aria-modal="true" :aria-label="text.search.dialogLabel">
          <div class="palette__field">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
              <circle cx="11" cy="11" r="6.4" />
              <path d="M16 16l4 4" />
            </svg>
            <input
              ref="inputRef"
              v-model="keyword"
              class="palette__input"
              type="text"
              :placeholder="text.search.placeholder"
              autocomplete="off"
              spellcheck="false"
              @keydown.down.prevent="move(1)"
              @keydown.up.prevent="move(-1)"
              @keydown.enter.prevent="hits[active] && go(hits[active])"
            />
            <button
              v-if="keyword"
              class="palette__clear"
              type="button"
              :aria-label="text.search.clear"
              @click="keyword = ''"
            >
              ×
            </button>
            <kbd class="palette__kbd">{{ text.search.esc }}</kbd>
          </div>

          <p v-if="error" class="palette__note is-error">{{ error }}</p>

          <ul v-else-if="hits.length" ref="listRef" class="palette__list">
            <li v-for="(hit, index) in hits" :key="hit.id">
              <button
                class="hit"
                :class="{ 'is-active': index === active }"
                type="button"
                @mouseenter="active = index"
                @click="go(hit)"
              >
                <span class="hit__row">
                  <span class="hit__title">
                    <span v-for="(piece, at) in parts(hit.title)" :key="at" :class="{ 'is-hit': piece.hit }">{{
                      piece.text
                    }}</span>
                  </span>
                  <span class="hit__badge" :class="{ 'is-treasure': hit.scope === 'treasure' }">{{ badgeOf(hit) }}</span>
                  <span v-if="hit.kind !== 'book'" class="hit__book">{{ hit.group }}</span>
                </span>
                <span class="hit__path">{{ pathOf(hit) }}</span>
                <span class="hit__snippet">
                  <span v-for="(piece, at) in parts(hit.snippet)" :key="at" :class="{ 'is-hit': piece.hit }">{{
                    piece.text
                  }}</span>
                </span>
              </button>
            </li>
          </ul>

          <p v-else-if="keyword && !loading" class="palette__note">{{ text.search.empty(keyword) }}</p>

          <p v-else class="palette__note">
            {{ loading ? text.search.loading : text.search.hint }}
          </p>

          <div class="palette__foot">
            <span>{{ text.search.keys }}</span>
            <span v-if="hits.length">{{ text.search.count(hits.length) }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="less">
.palette {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  justify-content: center;
  padding: 11vh 20px 20px;
  background-color: rgba(10, 13, 18, 0.42);
  backdrop-filter: blur(3px);
}

.palette__panel {
  width: min(620px, 100%);
  max-height: min(560px, 76vh);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-lg);
  background-color: var(--lib-color-panel);
  box-shadow: 0 24px 64px -20px rgba(10, 13, 18, 0.42);
}

.palette__field {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--lib-color-line);

  svg {
    width: 17px;
    height: 17px;
    flex: none;
    color: var(--lib-color-text-muted);
  }
}

.palette__input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--lib-color-text);
  font-family: inherit;
  font-size: 15px;
  line-height: 1.6;
  outline: none;

  &::placeholder {
    color: var(--lib-color-text-muted);
  }
}

.palette__clear {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  color: var(--lib-color-text-muted);
  font-size: 15px;
  line-height: 1;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }
}

.palette__kbd {
  flex: none;
  padding: 2px 6px;
  border: 1px solid var(--lib-color-line);
  border-radius: 5px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 11px;
}

.palette__list {
  flex: 1;
  overflow-y: auto;
  padding: 6px;
  margin: 0;
  list-style: none;
}

.hit {
  display: flex;
  flex-direction: column;
  gap: 3px;
  width: 100%;
  padding: 9px 10px;
  border-radius: var(--lib-radius-sm);
  text-align: left;

  &.is-active {
    background-color: var(--lib-color-primary-soft);
  }
}

.hit__row {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.hit__title {
  color: var(--lib-color-text);
  font-size: 14px;
  font-weight: 560;
}

.hit__badge {
  flex: none;
  margin-left: auto;
  padding: 1px 6px;
  border: 1px solid var(--lib-color-line);
  border-radius: 5px;
  color: var(--lib-color-text-muted);
  font-size: 10.5px;
  line-height: 1.5;

  &.is-treasure {
    border-color: transparent;
    color: var(--lib-color-primary);
    background-color: var(--lib-color-primary-soft);
  }
}

.hit__book {
  flex: none;
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.hit__path {
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.hit__snippet {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  color: var(--lib-color-text-secondary);
  font-size: 12.5px;
  line-height: 1.6;
}

.is-hit {
  color: var(--lib-color-primary);
  font-style: normal;
  background-color: transparent;
  font-weight: 600;
}

.palette__note {
  margin: 0;
  padding: 22px 16px;
  color: var(--lib-color-text-muted);
  font-size: 13px;
  text-align: center;

  &.is-error {
    color: var(--lib-color-warn);
  }
}

.palette__foot {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 14px;
  border-top: 1px solid var(--lib-color-line);
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

// 遮罩只管透明，面板自己再带一点位移，硬切会显得弹层是"跳"出来的
.palette-enter-active,
.palette-leave-active {
  transition: opacity 0.18s ease;
}

.palette-enter-active .palette__panel,
.palette-leave-active .palette__panel {
  transition:
    opacity 0.2s ease,
    transform 0.24s cubic-bezier(0.2, 0.7, 0.3, 1);
}

.palette-enter-from,
.palette-leave-to {
  opacity: 0;
}

.palette-enter-from .palette__panel,
.palette-leave-to .palette__panel {
  opacity: 0;
  transform: translateY(-12px) scale(0.985);
}
</style>
