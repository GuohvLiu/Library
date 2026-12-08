<script setup lang="ts">
import { computed, ref } from "vue";
import { text } from "../../config/text";

const copy = text.demo.containers;

const active = ref(copy.tabs[0].id);
const current = computed(() => copy.tabs.find((tab) => tab.id === active.value) ?? copy.tabs[0]);
</script>

<template>
  <div class="switch">
    <div class="switch__head">
      <p class="switch__title">{{ copy.title }}</p>
      <p class="switch__note">{{ copy.note }}</p>
    </div>

    <div class="switch__tabs" role="tablist">
      <button
        v-for="tab in copy.tabs"
        :key="tab.id"
        type="button"
        role="tab"
        class="switch__tab"
        :data-active="tab.id === active"
        :aria-selected="tab.id === active"
        @click="active = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="switch__body">
      <div class="switch__pane">
        <p class="switch__label">{{ copy.source }}</p>
        <pre class="switch__code"><code>{{ current.code }}</code></pre>
      </div>

      <div class="switch__pane">
        <p class="switch__label">{{ copy.preview }}</p>
        <!-- 直接用章节里的容器样式，看到的和正文里一模一样 -->
        <div v-if="current.id === 'lead'" class="md-lead">
          <p>{{ current.left }}</p>
        </div>
        <div v-else-if="current.id === 'compare'" class="md-compare">
          <div class="md-compare__col">
            <p>{{ current.left }}</p>
          </div>
          <div class="md-compare__col">
            <p>{{ current.right }}</p>
          </div>
        </div>
        <div v-else-if="current.id === 'quota'" class="md-quota">
          <p>{{ current.left }}</p>
        </div>
        <div v-else class="md-pit">
          <p>{{ current.left }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.switch {
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-panel);
  overflow: hidden;
}

.switch__head {
  padding: 14px 16px;
  border-bottom: 1px solid var(--lib-color-line);
  background-color: var(--lib-color-bg-soft);
}

.switch__title {
  font-size: 13.5px;
  font-weight: 600;
}

.switch__note {
  margin-top: 4px;
  color: var(--lib-color-text-muted);
  font-size: 12px;
}

.switch__tabs {
  display: flex;
  gap: 6px;
  padding: 12px 16px 0;
}

.switch__tab {
  padding: 5px 12px;
  border: 1px solid var(--lib-color-line);
  border-radius: 999px;
  color: var(--lib-color-text-secondary);
  font-size: 12.5px;
  transition:
    border-color 0.15s,
    color 0.15s,
    background-color 0.15s;

  &[data-active="true"] {
    border-color: var(--lib-color-primary);
    background-color: var(--lib-color-primary-soft);
    color: var(--lib-color-primary);
  }
}

.switch__body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 16px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
}

.switch__pane {
  min-width: 0;
}

.switch__label {
  margin-bottom: 8px;
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.switch__code {
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--lib-radius-sm);
  background-color: var(--lib-color-bg-soft);
  color: var(--lib-color-text-secondary);
  font-family: var(--lib-font-mono);
  font-size: 12.5px;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}

// 容器自带的上下留白在这里不需要，贴着标签走
.md-lead,
.md-pit,
.md-compare {
  margin-bottom: 0;
}
</style>