<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  points: number[];
  labels: string[];
}>();

const W = 520;
const H = 96;
const PAD = 8;

const coords = computed(() => {
  const max = Math.max(...props.points);
  const min = Math.min(...props.points);
  const span = max - min || 1;
  const step = (W - PAD * 2) / (props.points.length - 1);

  return props.points.map((value, index) => {
    const x = PAD + index * step;
    const y = H - PAD - ((value - min) / span) * (H - PAD * 2);
    return [x, y] as const;
  });
});

const line = computed(() =>
  coords.value.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")
);

const area = computed(() => {
  const first = coords.value[0];
  const last = coords.value[coords.value.length - 1];
  return `${line.value} L${last[0].toFixed(1)} ${H} L${first[0].toFixed(1)} ${H} Z`;
});
</script>

<template>
  <div class="spark">
    <svg class="spark__svg" viewBox="0 0 520 96" preserveAspectRatio="none" aria-label="近七日请求趋势">
      <defs>
        <linearGradient id="spark-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="var(--lib-color-primary)" stop-opacity="0.16" />
          <stop offset="1" stop-color="var(--lib-color-primary)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path :d="area" fill="url(#spark-area)" />
      <path
        :d="line"
        fill="none"
        stroke="var(--lib-color-primary)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
    <div class="spark__axis">
      <span v-for="label in labels" :key="label">{{ label }}</span>
    </div>
  </div>
</template>

<style scoped lang="less">
.spark__svg {
  display: block;
  width: 100%;
  height: 110px;
}

.spark__axis {
  display: flex;
  justify-content: space-between;
  padding-inline: 4px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 10.5px;
}
</style>
