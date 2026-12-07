<template>
  <article class="chapter">
    <p v-if="error" class="chapter__error">{{ error }}</p>

    <div v-else-if="article" class="chapter__layout">
      <nav class="chapter__nav" aria-label="本书目录">
        <div v-for="volume in book?.volumes ?? []" :key="volume.order" class="nav__volume">
          <button
            type="button"
            class="nav__volume-title"
            :data-open="isOpen(volume.order)"
            @click="toggleVolume(volume.order)"
          >
            <span>{{ volume.title }}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          <ul v-show="isOpen(volume.order)" class="nav__list">
            <li v-for="item in volume.chapters" :key="item.order">
              <RouterLink
                class="nav__link"
                :data-active="volume.order === currentVolume && item.order === currentChapter"
                :to="`/${project}/${volume.order}/${item.order}`"
              >
                <span class="nav__order">{{ item.order }}</span>
                <span>{{ item.title }}</span>
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>

      <div class="chapter__main">
        <nav class="chapter__crumb" aria-label="位置">
          <RouterLink class="chapter__crumb-link" to="/">回到首页</RouterLink>
          <span class="chapter__crumb-sep">/</span>
          <RouterLink class="chapter__crumb-link" :to="`/${project}`">{{ book?.name }}</RouterLink>
          <template v-if="volumeTitle">
            <span class="chapter__crumb-sep">/</span>
            <span class="chapter__crumb-text">{{ volumeTitle }}</span>
          </template>
        </nav>
        <h1 class="chapter__title">{{ article.title }}</h1>
        <p class="chapter__meta">{{ article.level }} · {{ article.updated }}</p>
        <p class="chapter__summary">{{ article.summary }}</p>
        <div
          ref="bodyRef"
          class="chapter__body md-body"
          v-html="article.html"
          @click="onBodyClick"
        />

        <nav v-if="prevChapter || nextChapter" class="pager" aria-label="章节翻页">
          <RouterLink v-if="prevChapter" class="pager__item" :to="prevChapter.to">
            <span class="pager__hint">← 上一章</span>
            <span class="pager__title">{{ prevChapter.title }}</span>
          </RouterLink>

          <RouterLink v-if="nextChapter" class="pager__item pager__item--next" :to="nextChapter.to">
            <span class="pager__hint">下一章 →</span>
            <span class="pager__title">{{ nextChapter.title }}</span>
          </RouterLink>
        </nav>
      </div>

      <aside class="chapter__aside">
        <p class="aside__title">本页目录</p>
        <ul class="aside__list">
          <li v-for="item in toc" :key="item.id">
            <a class="aside__link" :href="`#${item.id}`">{{ item.text }}</a>
          </li>
        </ul>
      </aside>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, createApp, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { App } from "vue";
import { RouterLink } from "vue-router";
import { loadBook, loadChapter } from "../api/content";
import { demos } from "../components/demos";
import type { Book, Chapter } from "../types/content";

const props = defineProps<{ project: string; volume: string; chapter: string }>();

const article = ref<Chapter | null>(null);
const book = ref<Book | null>(null);
const error = ref("");
const bodyRef = ref<HTMLElement | null>(null);
const toc = ref<{ id: string; text: string }[]>([]);
const open = ref<number[]>([]);

const currentVolume = computed(() => Number(props.volume));
const currentChapter = computed(() => Number(props.chapter));

const volumeTitle = computed(() => book.value?.volumes.find((item) => item.order === currentVolume.value)?.title ?? "");

// 把卷章树拍平成一条顺序列表，翻页只认位置，不认序号
const flatChapters = computed(() =>
  (book.value?.volumes ?? []).flatMap((volume) =>
    volume.chapters.map((chapter) => ({
      title: chapter.title,
      to: `/${props.project}/${volume.order}/${chapter.order}`,
      volume: volume.order,
      chapter: chapter.order
    }))
  )
);

const position = computed(() =>
  flatChapters.value.findIndex(
    (item) => item.volume === currentVolume.value && item.chapter === currentChapter.value
  )
);

const prevChapter = computed(() =>
  position.value > 0 ? flatChapters.value[position.value - 1] : null
);

const nextChapter = computed(() => {
  const list = flatChapters.value;
  return position.value >= 0 && position.value < list.length - 1 ? list[position.value + 1] : null;
});

function isOpen(order: number) {
  return open.value.includes(order);
}

function toggleVolume(order: number) {
  open.value = isOpen(order) ? open.value.filter((item) => item !== order) : [...open.value, order];
}

// 正文是 v-html 塞进来的，锚点只能在挂载之后去 DOM 里找
function collectToc() {
  const scope = bodyRef.value;
  toc.value = [];
  if (!scope) return;

  [...scope.querySelectorAll("h2")].forEach((heading, index) => {
    const id = `sec-${index + 1}`;
    heading.id = id;
    toc.value.push({ id, text: heading.textContent ?? "" });
  });
}

// 复制按钮是构建产物生成的，逐个绑监听会随章节切换泄漏，统一在容器上接一次
const copyTimers = new WeakMap<HTMLButtonElement, number>();

async function onBodyClick(event: MouseEvent) {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const button = target.closest(".md-code__copy");
  if (!(button instanceof HTMLButtonElement)) return;

  const lines = button.closest(".md-code")?.querySelectorAll(".md-code__line");
  if (!lines?.length) return;

  // 行号是 ::before 画出来的，不在文本里，逐行取内容拼回去就是干净的代码
  const text = [...lines].map((line) => line.textContent ?? "").join("\n");

  try {
    await navigator.clipboard.writeText(text);
    flash(button, "已复制");
  } catch {
    selectCode(lines);
    flash(button, "按 Ctrl+C");
  }
}

function flash(button: HTMLButtonElement, text: string) {
  const timer = copyTimers.get(button);
  if (timer) window.clearTimeout(timer);

  button.textContent = text;
  button.classList.add("is-done");

  copyTimers.set(
    button,
    window.setTimeout(() => {
      button.textContent = "复制";
      button.classList.remove("is-done");
    }, 1600)
  );
}

// 剪贴板不可用时（http 访问、旧浏览器），退回到选中，让用户自己按 Ctrl+C
function selectCode(lines: NodeListOf<Element>) {
  const first = lines[0];
  const last = lines[lines.length - 1];
  if (!first || !last) return;

  const range = document.createRange();
  range.setStartBefore(first);
  range.setEndAfter(last);

  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

// 演示位是构建产物留的空节点，按 data-demo-id 找组件挂进去
const demoApps: App[] = [];

function mountDemos() {
  unmountDemos();

  const scope = bodyRef.value;
  if (!scope) return;

  scope.querySelectorAll<HTMLElement>("[data-demo-id]").forEach((host) => {
    const component = demos.get(host.dataset.demoId ?? "");
    if (!component) return;

    const app = createApp(component);
    app.mount(host);
    host.classList.add("is-mounted");
    demoApps.push(app);
  });
}

// 章节一换，v-html 会把旧节点整片替换掉，先卸掉应用再让 Vue 动 DOM
function unmountDemos() {
  demoApps.splice(0).forEach((app) => app.unmount());
}

async function load() {
  unmountDemos();

  error.value = "";
  article.value = null;
  toc.value = [];

  try {
    const [chapter, loaded] = await Promise.all([
      loadChapter(props.project, props.volume, props.chapter),
      loadBook(props.project)
    ]);

    article.value = chapter;
    book.value = loaded;

    // 进来只展开当前卷，其余收起；用户手动展开的不受影响
    open.value = [Number(props.volume)];

    await nextTick();
    collectToc();
    mountDemos();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "这一章还没写";
  }
}

onMounted(load);
watch(() => [props.project, props.volume, props.chapter], load);
onBeforeUnmount(unmountDemos);
</script>

<style scoped lang="less">
.chapter {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 48px 28px 96px;
}

.chapter__layout {
  display: grid;
  grid-template-columns: 208px minmax(0, 1fr) 184px;
  gap: 32px;
  align-items: start;
}

.chapter__nav,
.chapter__aside {
  position: sticky;
  top: calc(var(--lib-header-height) + 24px);
  max-height: calc(100vh - var(--lib-header-height) - 48px);
  overflow-y: auto;
}

.chapter__main {
  min-width: 0;
}

.nav__volume + .nav__volume {
  margin-top: 4px;
}

.nav__volume-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 7px 8px;
  border-radius: 6px;
  color: var(--lib-color-text-secondary);
  font-size: 12.5px;
  font-weight: 600;
  text-align: left;
  transition: background-color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
  }

  svg {
    width: 14px;
    height: 14px;
    transition: transform 0.18s;
  }

  &[data-open="true"] svg {
    transform: rotate(180deg);
  }
}

.nav__link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px 6px 10px;
  border-left: 2px solid transparent;
  border-radius: 0 6px 6px 0;
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  line-height: 1.55;
  transition:
    color 0.15s,
    background-color 0.15s,
    border-color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }

  &[data-active="true"] {
    border-left-color: var(--lib-color-primary);
    background-color: var(--lib-color-primary-soft);
    color: var(--lib-color-primary);
  }
}

.nav__order {
  flex: none;
  font-family: var(--lib-font-mono);
  font-size: 11px;
  opacity: 0.7;
}

.chapter__crumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  color: var(--lib-color-text-muted);
  font-size: 12px;
}

.chapter__crumb-link {
  color: var(--lib-color-text-muted);
  transition: color 0.15s;

  &:hover {
    color: var(--lib-color-primary);
  }
}

.chapter__crumb-sep {
  opacity: 0.5;
}

.chapter__crumb-text {
  color: var(--lib-color-text-secondary);
}

.chapter__meta {
  margin-top: 8px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 11.5px;
}

.chapter__title {
  margin-top: 10px;
  font-size: 30px;
  font-weight: 680;
  letter-spacing: -0.02em;
}

.chapter__summary {
  max-width: 34em;
  margin-top: 12px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--lib-color-line);
  color: var(--lib-color-text-secondary);
  line-height: 1.75;
}

.chapter__body {
  max-width: 43rem;
  margin-top: 28px;
}

.aside__title {
  margin-bottom: 10px;
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.aside__link {
  display: block;
  padding: 4px 0 4px 10px;
  border-left: 1px solid var(--lib-color-line);
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  line-height: 1.65;
  transition:
    color 0.15s,
    border-color 0.15s;

  &:hover {
    border-left-color: var(--lib-color-primary);
    color: var(--lib-color-text);
  }
}

.chapter__error {
  margin-top: 28px;
  color: var(--lib-color-text-secondary);
}

.pager {
  display: none;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  max-width: 43rem;
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--lib-color-line);
}

.pager__item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  min-height: 68px;
  padding: 12px 16px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-panel);
  transition:
    border-color 0.18s,
    background-color 0.18s;

  &:hover {
    border-color: var(--lib-color-primary-line);
    background-color: var(--lib-color-bg-soft);
  }
}

.pager__item--next {
  grid-column: 2;
  text-align: right;
}

.pager__hint {
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.pager__title {
  color: var(--lib-color-text);
  font-size: 14px;
  font-weight: 560;
  line-height: 1.5;
}

@media (max-width: 1279px) {
  .chapter__layout {
    grid-template-columns: 208px minmax(0, 1fr);
    gap: 28px;
  }

  .chapter__aside {
    display: none;
  }
}

@media (max-width: 1023px) {
  .chapter__layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .chapter__nav {
    display: none;
  }

  // 侧栏收起之后没有别的入口翻章，翻页只在这一档出现
  .pager {
    display: grid;
  }
}

@media (max-width: 767px) {
  .chapter {
    padding: 32px 16px 64px;
  }

  .chapter__title {
    font-size: 26px;
  }

  .pager {
    grid-template-columns: 1fr;
  }

  .pager__item--next {
    grid-column: 1;
  }
}
</style>
