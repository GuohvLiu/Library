<script setup lang="ts">
import { computed } from "vue";
import type { CategoryCardData } from "../../types/content";
import BaseCard from "./BaseCard.vue";
import CardFoot from "./CardFoot.vue";
import CardHead from "./CardHead.vue";
import CardTags from "./CardTags.vue";
import CategoryIcon from "./CategoryIcon.vue";

const props = defineProps<{ category: CategoryCardData }>();

const updatedText = computed(() => {
  const [year, month, day] = props.category.updatedAt.split("-");
  return year && month && day ? `${month}.${day} 更新` : "待更新";
});
</script>

<template>
  <BaseCard :to="`/treasure/${category.id}`">
    <CardHead :name="category.name" :badge="`${category.count} 个`">
      <template #icon><CategoryIcon :id="category.id" /></template>
    </CardHead>

    <p class="summary">{{ category.summary }}</p>

    <CardTags :tags="category.tags" />

    <CardFoot :items="[`${category.count} 个资源`, updatedText]" />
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
