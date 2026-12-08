<script setup lang="ts">
defineProps<{ id: string }>();

// 一个分类配一条线稿路径，认不出来就用书
const PATHS: Record<string, string> = {
  military: "M12 3.2 19 6v5.2c0 4.3-2.9 7.9-7 9.6-4.1-1.7-7-5.3-7-9.6V6l7-2.8zM9.2 11.6l2 2 3.8-4",
  scifi:
    "M3.6 12c0-2.2 3.8-4 8.4-4s8.4 1.8 8.4 4-3.8 4-8.4 4-8.4-1.8-8.4-4zM12 10.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8",
  web: "M4 6.5h16v11H4zM4 10h16M9.5 6.5v11",
  electric: "M13.4 3.4 6.2 13.6h4.8L10 20.6l7.4-10.4h-5l1-6.8"
};

const FALLBACK = "M5 4.5h9.2a2 2 0 0 1 2 2v13H7.2a2.2 2.2 0 0 1-2.2-2.2zM16.2 8h2.6v11.5h-9";
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path :d="PATHS[id] ?? FALLBACK" />
  </svg>
</template>
