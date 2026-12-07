<script setup lang="ts">
import { onMounted, ref } from "vue";

const health = ref<string>("检测中…");

onMounted(async () => {
  try {
    const res = await fetch("/api/health");
    const data = await res.json();
    health.value = `${data.service} · ${data.colo ?? "未知节点"} · ${data.time}`;
  } catch {
    health.value = "接口未接通";
  }
});
</script>

<template>
  <main style="font-family: system-ui; padding: 48px">
    <h1 style="margin: 0 0 12px">library</h1>
    <p style="color: #666; margin: 0">静态页已加载</p>
    <p style="color: #666; margin: 6px 0 0">接口：{{ health }}</p>
  </main>
</template>
