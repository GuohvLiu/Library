<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { loadIndex } from "../api/content";
import KnowledgeSky from "../components/KnowledgeSky.vue";
import MeterStat from "../components/MeterStat.vue";
import ProjectCard from "../components/ProjectCard.vue";
import SparkLine from "../components/SparkLine.vue";
import { usage } from "../data/usage";
import { useSearch } from "../composables/useSearch";
import { setPageMeta } from "../utils/meta";
import type { SiteIndex } from "../types/content";

const { openSearch } = useSearch();

const index = ref<SiteIndex | null>(null);
const error = ref("");

const chapterTotal = computed(() => (index.value?.projects ?? []).reduce((sum, item) => sum + item.chapters, 0));

const stats = computed(() => [
  { value: String(index.value?.projects.length ?? 0), label: "个经验" },
  { value: String(chapterTotal.value), label: "章成稿" },
  { value: "12.07", label: "建站" }
]);

const peak = computed(() => Math.max(...usage.requests.map((item) => item.value)));
const peakPercent = computed(() => ((peak.value / 100000) * 100).toFixed(1));

const dateText = (date: string) => {
  const [, month, day] = date.split("-");
  return month && day ? `${month}.${day}` : date;
};

onMounted(async () => {
  setPageMeta("library · 开源技术书架", "一个域名下的开源技术书架：每个经验的积累都是文档、可跑示例和线上演示。");

  try {
    index.value = await loadIndex();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "内容读取失败";
  }
});
</script>

<template>
  <section class="hero">
    <div class="hero__sky">
      <KnowledgeSky :points="chapterTotal" :from="0.5" :to="0.99" :top="0.1" :bottom="0.94" />
    </div>

    <div class="hero__main">
      <span class="hero__eyebrow">开源 · 免登录 · 全站可读</span>
      <h1 class="hero__title">Guohv 的图书馆</h1>
      <p class="hero__desc">
        每个经验的积累都可以书写出一本厚重的书：先讲清楚为什么这么做，再给能跑起来的代码，最后留一个线上能点的演示。
      </p>
      <button class="hero__search" type="button" @click="openSearch()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
          <circle cx="11" cy="11" r="6.4" />
          <path d="M16 16l4 4" />
        </svg>
        <span>搜章节，也搜正文里的词</span>
        <kbd>/</kbd>
      </button>
      <div class="hero__stats">
        <div v-for="item in stats" :key="item.label" class="stat">
          <span class="stat__value">{{ item.value }}</span>
          <span class="stat__label">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </section>

  <section id="projects" class="section">
    <div class="section__head">
      <h2 class="section__title">开放图书馆</h2>
      <span class="section__meta">{{ index?.projects.length ?? 0 }} 个连载中</span>
    </div>
    <p v-if="error" class="section__error">{{ error }}</p>
    <div v-else class="grid">
      <ProjectCard v-for="item in index?.projects ?? []" :key="item.id" :project="item" />
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2 class="section__title">最近更新</h2>
    </div>
    <div class="rows">
      <RouterLink v-for="item in index?.updates ?? []" :key="item.href" class="row" :to="item.href">
        <span class="row__date">{{ dateText(item.date) }}</span>
        <span class="row__title">{{ item.title }}</span>
        <span class="row__project">{{ item.project }}</span>
      </RouterLink>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2 class="section__title">本站用量</h2>
      <span class="section__meta">每 6 小时取一次快照 · 当前为示意数据</span>
    </div>
    <div class="meters">
      <MeterStat v-for="item in usage.meters" :key="item.label" v-bind="item" />
    </div>
    <div class="chart">
      <div class="chart__head">
        <span class="chart__title">近七日请求</span>
        <span class="chart__note">峰值 {{ peak.toLocaleString() }} · 占日上限 {{ peakPercent }}%</span>
      </div>
      <SparkLine :points="usage.requests.map((item) => item.value)" :labels="usage.requests.map((item) => item.date)" />
    </div>
  </section>
</template>

<style scoped lang="less">
.hero {
  position: relative;
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 72px 28px 44px;
}

// 星图铺满首屏，靠遮罩往文字那边淡出，边界不出现硬边
.hero__sky {
  position: absolute;
  inset: 0;
  pointer-events: none;
  mask-image: radial-gradient(128% 118% at 70% 44%, #000 44%, transparent 88%);
  -webkit-mask-image: radial-gradient(128% 118% at 70% 44%, #000 44%, transparent 88%);
}

.hero__main {
  position: relative;
  z-index: 1;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px;
  border: 1px solid var(--lib-color-primary-line);
  border-radius: 99px;
  background-color: var(--lib-color-primary-soft);
  color: var(--lib-color-primary);
  font-size: 12px;

  &::before {
    content: "";
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background-color: currentColor;
  }
}

.hero__title {
  max-width: 16em;
  margin-top: 22px;
  font-size: 44px;
  font-weight: 680;
  line-height: 1.14;
  letter-spacing: -0.028em;
}

.hero__desc {
  max-width: 34em;
  margin-top: 14px;
  color: var(--lib-color-text-secondary);
  line-height: 1.75;
}

.hero__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 34px;
  margin-top: 36px;
}

// 长得像输入框，其实是个按钮，点开走同一个搜索弹层
.hero__search {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(388px, 100%);
  height: 42px;
  margin-top: 24px;
  padding: 0 10px 0 13px;
  border: 1px solid var(--lib-color-line);
  border-radius: 10px;
  background-color: color-mix(in srgb, var(--lib-color-panel) 72%, transparent);
  color: var(--lib-color-text-muted);
  font-size: 13.5px;
  line-height: 1;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;

  &:hover {
    border-color: var(--lib-color-primary-line);
    box-shadow: var(--lib-shadow-card);
  }

  svg {
    flex: none;
    width: 16px;
    height: 16px;
  }

  span {
    flex: 1;
    text-align: left;
  }

  kbd {
    flex: none;
    padding: 2px 6px;
    border: 1px solid var(--lib-color-line);
    border-radius: 5px;
    font-family: var(--lib-font-mono);
    font-size: 10.5px;
  }
}

.stat__value {
  display: block;
  font-size: 19px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.stat__label {
  display: block;
  margin-top: 1px;
  color: var(--lib-color-text-muted);
  font-size: 12px;
}

.section {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 0 28px 56px;
}

.section__head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}

.section__title {
  font-size: 15px;
  font-weight: 600;
}

.section__meta {
  color: var(--lib-color-text-muted);
  font-size: 12px;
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

.meters {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.chart {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-panel);
}

.chart__head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chart__title {
  font-size: 12.5px;
  font-weight: 600;
}

.chart__note {
  margin-left: auto;
  color: var(--lib-color-text-muted);
  font-size: 11px;
}

@media (max-width: 1023px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .meters {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 767px) {
  .hero {
    padding: 44px 16px 32px;
  }

  .hero__sky {
    mask-image: radial-gradient(130% 80% at 66% 32%, #000 26%, transparent 76%);
    -webkit-mask-image: radial-gradient(130% 80% at 66% 32%, #000 26%, transparent 76%);
    opacity: 0.75;
  }

  .hero__title {
    font-size: 30px;
    letter-spacing: -0.02em;
  }

  .hero__stats {
    gap: 24px;
    margin-top: 28px;
  }

  // 手机上搜索条铺满，别缩在左边
  .hero__search {
    width: 100%;
    margin-top: 20px;
  }

  .section {
    padding: 0 16px 40px;
  }

  .chart {
    padding: 12px;
  }

  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
