<script setup lang="ts">
import { computed } from "vue";
import BrandMark from "../BrandMark.vue";
import BaseCard from "./BaseCard.vue";
import CardFoot from "./CardFoot.vue";
import CardHead from "./CardHead.vue";
import CardTags from "./CardTags.vue";
import { text } from "../../config/text";
import { bookStatusLabel } from "../../constants/status";
import type { ProjectCardData } from "../../types/content";
import { updatedLabel } from "../../utils/date";

const props = defineProps<{ project: ProjectCardData }>();

const statusLabel = computed(() => bookStatusLabel(props.project.status));

const updatedText = computed(() => updatedLabel(props.project.updatedAt));
</script>

<template>
  <BaseCard :to="project.href">
    <CardHead :name="project.name" :badge="statusLabel">
      <template #icon><BrandMark /></template>
    </CardHead>

    <p class="summary">{{ project.summary }}</p>

    <CardTags :tags="project.tags" />

    <CardFoot :items="[text.card.chapters(project.chapters), updatedText]" />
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
