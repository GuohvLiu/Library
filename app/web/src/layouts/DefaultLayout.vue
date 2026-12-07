<script setup lang="ts">
import AppFooter from "../components/AppFooter.vue";
import AppHeader from "../components/AppHeader.vue";
import OfflineNotice from "../components/OfflineNotice.vue";
import SearchPalette from "../components/SearchPalette.vue";
</script>

<template>
  <div class="layout">
    <AppHeader />
    <main class="layout__main">
      <router-view />
    </main>
    <AppFooter />
    <SearchPalette />
    <OfflineNotice />
  </div>
</template>

<style scoped lang="less">
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout__main {
  flex: 1;
}
</style>
