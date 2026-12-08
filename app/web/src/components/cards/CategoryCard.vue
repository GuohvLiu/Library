<script setup lang="ts">
import { computed } from "vue";
import type { CategoryCardData } from "../../types/content";
import { text } from "../../config/text";
import { updatedLabel } from "../../utils/date";
import BaseCard from "./BaseCard.vue";
import CardFoot from "./CardFoot.vue";
import CardHead from "./CardHead.vue";
import CardTags from "./CardTags.vue";
import CategoryIcon from "./CategoryIcon.vue";

const props = defineProps<{ category: CategoryCardData }>();

const updatedText = computed(() => updatedLabel(props.category.updatedAt));
</script>

<template>
  <BaseCard :to="`/treasure/${category.id}`">
    <CardHead :name="category.name" :badge="text.card.units(category.count)">
      <template #icon><CategoryIcon :id="category.id" /></template>
    </CardHead>

    <p class="summary">{{ category.summary }}</p>

    <CardTags :tags="category.tags" />

    <CardFoot :items="[text.card.resources(category.count), updatedText]" />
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
