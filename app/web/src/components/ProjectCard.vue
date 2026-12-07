<script setup lang="ts">
import { computed } from "vue";
import BrandMark from "./BrandMark.vue";
import type { ProjectCardData } from "../types/content";

const props = defineProps<{ project: ProjectCardData }>();

const statusText: Record<string, string> = {
  writing: "连载中",
  done: "已完结",
  planned: "待定"
};

const statusLabel = computed(() => statusText[props.project.status] ?? "连载中");

// 卡片脚注只放月日，年份占地方又没有信息量
const updatedText = computed(() => {
  const [year, month, day] = props.project.updatedAt.split("-");
  return year && month && day ? `${month}.${day} 更新` : "待更新";
});
</script>

<template>
  <RouterLink class="card" :to="project.href">
    <div class="card__head">
      <span class="card__icon"><BrandMark /></span>
      <span class="card__name">{{ project.name }}</span>
      <span class="card__status" :data-status="project.status">
        {{ statusLabel }}
      </span>
    </div>

    <p class="card__summary">{{ project.summary }}</p>

    <div class="card__tags">
      <span v-for="tag in project.tags" :key="tag" class="card__tag">{{ tag }}</span>
    </div>

    <div class="card__foot">
      <span>{{ project.chapters }} 章</span>
      <span>·</span>
      <span>{{ updatedText }}</span>
      <span class="card__arrow">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M5 12h13M13 6l6 6-6 6" />
        </svg>
      </span>
    </div>
  </RouterLink>
</template>

<style scoped lang="less">
.card {
  display: flex;
  flex-direction: column;
  padding: 20px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-panel);
  transition:
    border-color 0.18s,
    box-shadow 0.18s,
    transform 0.18s;

  &:hover {
    border-color: var(--lib-color-line-strong);
    box-shadow: var(--lib-shadow-card);
    transform: translateY(-1px);
  }
}

.card__head {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 14px;
}

.card__icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background-color: var(--lib-color-primary-soft);
  color: var(--lib-color-primary);

  svg {
    width: 19px;
    height: 19px;
  }
}

.card__name {
  font-size: 15px;
  font-weight: 620;
  letter-spacing: -0.01em;
}

.card__status {
  margin-left: auto;
  padding: 2px 7px;
  border-radius: 5px;
  background-color: var(--lib-color-primary-soft);
  color: var(--lib-color-primary);
  font-size: 11px;
}

.card__summary {
  display: -webkit-box;
  overflow: hidden;
  margin-bottom: 16px;
  color: var(--lib-color-text-secondary);
  font-size: 13.5px;
  line-height: 1.7;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.card__tag {
  padding: 2px 6px;
  border: 1px solid var(--lib-color-line);
  border-radius: 5px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 10.5px;
}

.card__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--lib-color-line);
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.card__arrow {
  margin-left: auto;
  transition:
    transform 0.18s,
    color 0.18s;

  svg {
    width: 15px;
    height: 15px;
  }
}

.card:hover .card__arrow {
  color: var(--lib-color-primary);
  transform: translateX(3px);
}
</style>
