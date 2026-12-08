<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { text } from "../config/text";

const offline = ref(!navigator.onLine);

const sync = () => {
  offline.value = !navigator.onLine;
};

onMounted(() => {
  window.addEventListener("online", sync);
  window.addEventListener("offline", sync);
});

onBeforeUnmount(() => {
  window.removeEventListener("online", sync);
  window.removeEventListener("offline", sync);
});
</script>

<template>
  <Transition name="offline">
    <p v-if="offline" class="offline">{{ text.offline.notice }}</p>
  </Transition>
</template>

<style scoped lang="less">
.offline {
  position: fixed;
  left: 16px;
  bottom: 16px;
  z-index: 70;
  padding: 7px 12px;
  border: 1px solid var(--lib-color-warn-line);
  border-radius: 99px;
  background-color: var(--lib-color-warn-soft);
  color: var(--lib-color-warn);
  font-size: 12px;
  line-height: 1.4;
  box-shadow: var(--lib-shadow-card);
}

.offline-enter-active,
.offline-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.offline-enter-from,
.offline-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>