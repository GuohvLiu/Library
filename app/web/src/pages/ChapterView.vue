<template>
  <article class="chapter">
    <div v-if="error" class="chapter__error">
      <p class="chapter__error-text">{{ error }}</p>
      <div class="chapter__error-actions">
        <button class="chapter__error-btn" type="button" @click="openSearch()">{{ text.common.search }}</button>
        <RouterLink class="chapter__error-btn chapter__error-btn--ghost" to="/">{{ text.common.home }}</RouterLink>
      </div>
    </div>

    <div v-else-if="article" class="chapter__layout">
      <div class="chapter__nav">
        <ChapterNav :book="book" :project="project" :volume="currentVolume" :chapter="currentChapter" />
      </div>

      <div class="chapter__main">
        <div class="chapter__tools">
          <button class="chapter__drawer-btn" type="button" @click="drawer = true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
            <span>{{ text.chapter.toc }}</span>
          </button>
        </div>
        <nav class="chapter__crumb" :aria-label="text.chapter.crumbLabel">
          <RouterLink class="chapter__crumb-link" to="/">{{ text.common.home }}</RouterLink>
          <span class="chapter__crumb-sep">/</span>
          <RouterLink class="chapter__crumb-link" :to="`/${project}`">{{ book?.name }}</RouterLink>
          <template v-if="volumeTitle">
            <span class="chapter__crumb-sep">/</span>
            <span class="chapter__crumb-text">{{ volumeTitle }}</span>
          </template>
        </nav>
        <h1 class="chapter__title">{{ article.title }}</h1>
        <p class="chapter__meta">{{ article.updated }}</p>
        <p class="chapter__summary">{{ article.summary }}</p>
        <div ref="bodyRef" class="chapter__body md-body" v-html="article.html" @click="onBodyClick" />

        <SupportEntry variant="inline" />

        <nav v-if="prevChapter || nextChapter" class="pager" :aria-label="text.chapter.pagerLabel">
          <RouterLink v-if="prevChapter" class="pager__item" :to="prevChapter.to">
            <span class="pager__hint">{{ text.chapter.prev }}</span>
            <span class="pager__title">{{ prevChapter.title }}</span>
          </RouterLink>

          <RouterLink v-if="nextChapter" class="pager__item pager__item--next" :to="nextChapter.to">
            <span class="pager__hint">{{ text.chapter.next }}</span>
            <span class="pager__title">{{ nextChapter.title }}</span>
          </RouterLink>
        </nav>
      </div>

      <aside class="chapter__aside">
        <p class="aside__title">{{ text.chapter.asideToc }}</p>
        <ul class="aside__list">
          <li v-for="item in toc" :key="item.id">
            <a class="aside__link" :data-active="item.id === activeToc" :href="`#${item.id}`">{{ item.text }}</a>
          </li>
        </ul>
      </aside>
    </div>

    <div v-else class="chapter__skeleton">
      <SkeletonBlock w="54%" h="30px" />
      <SkeletonBlock w="96px" h="12px" />

      <div class="chapter__skeleton-body">
        <SkeletonBlock v-for="n in 8" :key="n" :w="n % 4 === 0 ? '62%' : '100%'" h="13px" />
      </div>
    </div>

    <Teleport to="body">
      <Transition name="drawer">
        <div v-if="drawer" class="drawer" @click.self="drawer = false">
          <aside class="drawer__panel" :aria-label="text.chapter.navLabel">
            <header class="drawer__head">
              <span class="drawer__name">{{ book?.name }}</span>
              <button
                class="drawer__close"
                type="button"
                :aria-label="text.chapter.closeToc"
                @click="drawer = false"
              >
                ×
              </button>
            </header>
            <div class="drawer__body">
              <ChapterNav :book="book" :project="project" :volume="currentVolume" :chapter="currentChapter" />
            </div>
          </aside>
        </div>
      </Transition>
    </Teleport>
  </article>
</template>

<script setup lang="ts">
import { computed, createApp, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { App } from "vue";
import { RouterLink } from "vue-router";
import { loadBook, loadChapter, hasProject } from "../api/notes";
import { ContentError } from "../api/request";
import ChapterNav from "../components/ChapterNav.vue";
import SupportEntry from "../components/SupportEntry.vue";
import SkeletonBlock from "../components/SkeletonBlock.vue";
import { demos } from "../components/demos";
import { site } from "../config/site";
import { text } from "../config/text";
import { lockScroll, unlockScroll } from "../composables/useScrollLock";
import { useSearch } from "../composables/useSearch";
import { setPageMeta } from "../utils/meta";
import type { Book, Chapter } from "../types/content";

const props = defineProps<{ project: string; volume: string; chapter: string }>();

const { openSearch } = useSearch();

const article = ref<Chapter | null>(null);
const book = ref<Book | null>(null);
const error = ref("");
const bodyRef = ref<HTMLElement | null>(null);
const toc = ref<{ id: string; text: string }[]>([]);
const drawer = ref(false);
const activeToc = ref("");
let scrollFrame = 0;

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
  flatChapters.value.findIndex((item) => item.volume === currentVolume.value && item.chapter === currentChapter.value)
);

const prevChapter = computed(() => (position.value > 0 ? flatChapters.value[position.value - 1] : null));

const nextChapter = computed(() => {
  const list = flatChapters.value;
  return position.value >= 0 && position.value < list.length - 1 ? list[position.value + 1] : null;
});

// 抽屉只在窄屏出现，开着的时候锁滚动，Esc 直接关
watch(drawer, (value) => {
  if (value) lockScroll();
  else unlockScroll();
});

function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && drawer.value) drawer.value = false;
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
  const source = [...lines].map((line) => line.textContent ?? "").join("\n");

  try {
    await navigator.clipboard.writeText(source);
    flash(button, text.chapter.copied);
  } catch {
    selectCode(lines);
    flash(button, text.chapter.copyHint);
  }
}

function flash(button: HTMLButtonElement, label: string) {
  const timer = copyTimers.get(button);
  if (timer) window.clearTimeout(timer);

  button.textContent = label;
  button.classList.add("is-done");

  copyTimers.set(
    button,
    window.setTimeout(() => {
      button.textContent = text.chapter.copy;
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

// 右栏目录跟着阅读位置走：取最后一个越过顶栏的小节，没越过就整栏都不选中
function pickActive() {
  scrollFrame = 0;

  const scope = bodyRef.value;
  if (!scope) return;

  const headings = [...scope.querySelectorAll("h2")];
  if (!headings.length) {
    activeToc.value = "";
    return;
  }

  let current = headings[0].getBoundingClientRect().top > 96 ? "" : headings[0].id;

  for (const heading of headings) {
    if (heading.getBoundingClientRect().top > 96) break;
    current = heading.id;
  }

  activeToc.value = current;
}

// 滚动事件一秒能来上百次，只留最后一帧去量位置
function onScroll() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(pickActive);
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

// 复制按钮的字也归文案表，构建产物里只留空壳，挂载后补上
function labelCopy() {
  const scope = bodyRef.value;
  if (!scope) return;

  scope.querySelectorAll<HTMLButtonElement>(".md-code__copy").forEach((button) => {
    button.textContent = text.chapter.copy;
  });
}

// 章节一换，v-html 会把旧节点整片替换掉，先卸掉应用再让 Vue 动 DOM
function unmountDemos() {
  demoApps.splice(0).forEach((app) => app.unmount());
}

async function load() {
  unmountDemos();
  drawer.value = false;

  error.value = "";
  article.value = null;
  toc.value = [];
  setPageMeta(site.name);

  try {
    // 路径里的书先对上书单，再决定去取哪一章
    if (!(await hasProject(props.project))) {
      error.value = text.chapter.missingBook(props.project);
      setPageMeta(text.chapter.title.missing);
      return;
    }

    const [chapter, loaded] = await Promise.all([
      loadChapter(props.project, props.volume, props.chapter),
      loadBook(props.project)
    ]);

    article.value = chapter;
    book.value = loaded;

    setPageMeta(`${chapter.title} · ${loaded.name}`, chapter.summary);

    await nextTick();
    collectToc();
    mountDemos();
    labelCopy();
    pickActive();
  } catch (cause) {
    // 产物里的 html 兜底和真缺文件在这里分开讲，别的错误原样透出
    const pageInsteadOfJson = cause instanceof ContentError && cause.kind === "page";
    error.value = pageInsteadOfJson
      ? text.chapter.notWritten
      : cause instanceof Error
        ? cause.message
        : text.chapter.fallback;
    setPageMeta(text.chapter.title.missing);
  }
}

onMounted(() => {
  load();
  window.addEventListener("keydown", onKeydown);
  window.addEventListener("scroll", onScroll, { passive: true });
});

watch(() => [props.project, props.volume, props.chapter], load);

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  window.removeEventListener("scroll", onScroll);
  if (scrollFrame) cancelAnimationFrame(scrollFrame);
  unmountDemos();
  unlockScroll();
});
</script>

<style scoped lang="less">
.chapter {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 48px 28px 96px;
}

.chapter__skeleton {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 760px;
}

.chapter__skeleton-body {
  display: flex;
  flex-direction: column;
  gap: 13px;
  margin-top: 16px;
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

// 窄屏专用：顶栏之下的目录入口
.chapter__tools {
  display: none;
  margin-bottom: 14px;
}

.chapter__drawer-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 11px;
  border: 1px solid var(--lib-color-line);
  border-radius: 7px;
  color: var(--lib-color-text-secondary);
  font-size: 12.5px;
  transition:
    border-color 0.15s,
    color 0.15s;

  &:hover {
    border-color: var(--lib-color-primary-line);
    color: var(--lib-color-text);
  }

  svg {
    width: 15px;
    height: 15px;
  }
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
  // 与正文同宽，摘要末尾那行才不会被提前折断
  max-width: 43rem;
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

  &[data-active="true"] {
    border-left-color: var(--lib-color-primary);
    color: var(--lib-color-primary);
  }
}

.chapter__error {
  margin-top: 28px;
  max-width: 34em;
}

.chapter__error-text {
  color: var(--lib-color-text-secondary);
  line-height: 1.8;
}

.chapter__error-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 18px;
}

.chapter__error-btn {
  display: inline-flex;
  align-items: center;
  height: 38px;
  padding-inline: 18px;
  border-radius: var(--lib-radius-sm);
  background-color: var(--lib-color-primary);
  color: var(--lib-color-primary-contrast);
  font-size: var(--lib-font-size-sm);

  &:hover {
    background-color: var(--lib-color-primary-hover);
    color: var(--lib-color-primary-contrast);
  }
}

.chapter__error-btn--ghost {
  border: 1px solid var(--lib-color-line);
  background-color: transparent;
  color: var(--lib-color-text-secondary);

  &:hover {
    border-color: var(--lib-color-primary-line);
    background-color: transparent;
    color: var(--lib-color-text);
  }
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

.drawer {
  position: fixed;
  inset: 0;
  z-index: 80;
  display: flex;
  background-color: rgba(10, 13, 18, 0.42);
  backdrop-filter: blur(2px);
}

.drawer__panel {
  display: flex;
  flex-direction: column;
  width: min(292px, 84vw);
  height: 100%;
  border-right: 1px solid var(--lib-color-line);
  background-color: var(--lib-color-panel);
  box-shadow: 20px 0 48px -28px rgba(10, 13, 18, 0.42);
}

.drawer__head {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 8px 0 16px;
  border-bottom: 1px solid var(--lib-color-line);
}

.drawer__name {
  font-size: 13.5px;
  font-weight: 600;
}

.drawer__close {
  margin-left: auto;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  color: var(--lib-color-text-muted);
  font-size: 17px;
  line-height: 1;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }
}

.drawer__body {
  flex: 1;
  overflow-y: auto;
  padding: 10px 8px 24px;
}

// 面板从左边推出来，遮罩同步淡入
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.18s ease;
}

.drawer-enter-active .drawer__panel,
.drawer-leave-active .drawer__panel {
  transition: transform 0.24s cubic-bezier(0.2, 0.7, 0.3, 1);
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .drawer__panel,
.drawer-leave-to .drawer__panel {
  transform: translateX(-100%);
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

  .chapter__tools {
    display: block;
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
