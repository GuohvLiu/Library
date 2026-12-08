<script setup lang="ts">
import { computed } from "vue";
import BrandMark from "../BrandMark.vue";
import BaseCard from "./BaseCard.vue";
import CardFoot from "./CardFoot.vue";
import CardHead from "./CardHead.vue";
import CardTags from "./CardTags.vue";
import type { ProjectCardData } from "../../types/content";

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
  <BaseCard :to="project.href">
    <CardHead :name="project.name" :badge="statusLabel">
      <template #icon><BrandMark /></template>
    </CardHead>

    <p class="summary">{{ project.summary }}</p>

    <CardTags :tags="project.tags" />

    <CardFoot :items="[`${project.chapters} 章`, updatedText]" />
  </BaseCard>
</template>

<style scoped lang="less">
.summary {
  display: -webkit-box;
  overflow: hidden;
  margin-bottom: 16px;
  color: var(--lib-color-text-secondary);
  font-size: 13.5px;
  line-height: 1.7;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
</style>
