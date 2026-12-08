<script setup lang="ts">
import { ref } from "vue";
import { text } from "../../config/text";

const copy = text.demo.batch;

const batches = ref(0);
const rows = ref(0);
const message = ref("");

// 一批固定两行，模拟 batch() 里两条语句一起提交
function write() {
  batches.value += 1;
  rows.value += 2;
  message.value = copy.done(batches.value);
}

function reset() {
  batches.value = 0;
  rows.value = 0;
  message.value = "";
}
</script>

<template>
  <div class="batch">
    <div class="batch__head">
      <p class="batch__title">{{ copy.title }}</p>
      <p class="batch__note">{{ copy.note }}</p>
    </div>

    <div class="batch__body">
      <div class="batch__stats">
        <div class="batch__stat">
          <span class="batch__value">{{ batches }}</span>
          <span class="batch__label">{{ copy.batches }}</span>
        </div>
        <div class="batch__stat">
          <span class="batch__value">{{ rows }}</span>
          <span class="batch__label">{{ copy.rows }}</span>
        </div>
      </div>

      <p class="batch__log" :data-empty="!message">{{ message || copy.empty }}</p>
    </div>

    <div class="batch__foot">
      <button class="batch__button" type="button" @click="write">{{ copy.submit }}</button>
      <button class="batch__button batch__button--ghost" type="button" @click="reset">{{ copy.reset }}</button>
    </div>
  </div>
</template>

<style scoped lang="less">
.batch {
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: var(--lib-color-panel);
  overflow: hidden;
}

.batch__head {
  padding: 14px 16px;
  border-bottom: 1px solid var(--lib-color-line);
  background-color: var(--lib-color-bg-soft);
}

.batch__title {
  font-size: 13.5px;
  font-weight: 600;
}

.batch__note {
  margin-top: 4px;
  color: var(--lib-color-text-muted);
  font-size: 12px;
}

.batch__body {
  padding: 16px;
}

.batch__stats {
  display: flex;
  gap: 32px;
}

.batch__value {
  display: block;
  font-family: var(--lib-font-mono);
  font-size: 22px;
  font-weight: 600;
  line-height: 1.2;
}

.batch__label {
  display: block;
  margin-top: 2px;
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.batch__log {
  margin-top: 14px;
  color: var(--lib-color-text-secondary);
  font-size: 12.5px;
}

.batch__log[data-empty="true"] {
  color: var(--lib-color-text-muted);
}

.batch__foot {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--lib-color-line);
}

.batch__button {
  padding: 6px 12px;
  border-radius: 7px;
  background-color: var(--lib-color-primary);
  color: var(--lib-color-primary-contrast);
  font-size: 12.5px;
  transition: background-color 0.15s;

  &:hover {
    background-color: var(--lib-color-primary-hover);
  }
}

.batch__button--ghost {
  border: 1px solid var(--lib-color-line);
  background-color: transparent;
  color: var(--lib-color-text-secondary);

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }
}
</style>