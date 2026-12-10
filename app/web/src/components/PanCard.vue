<script setup lang="ts">
import { ref } from "vue";
import { text } from "../config/text";
import { LINK_STATUS, type LinkStatus } from "../constants/status";
import type { Resource } from "../types/content";

// 状态点等链接检测上线后才传进来，没传就是没检查过，按有效显示
const props = withDefaults(defineProps<{ resource: Resource; status?: LinkStatus }>(), { status: "valid" });

const hint = ref("");

async function copy(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value);
    hint.value = text.pan.copied(label);
  } catch {
    hint.value = text.pan.copyFailed;
  }

  setTimeout(() => {
    hint.value = "";
  }, 1600);
}

// 正文没写的时候，网盘卡下面只留格式、大小和日期那一行
const checkedText = () => {
  const bits = [
    props.resource.kind === "folder" ? text.pan.folder : props.resource.format,
    props.resource.size,
    props.resource.updated ? text.pan.collected(props.resource.updated) : ""
  ].filter(Boolean);

  return bits.join(" · ");
};
</script>

<template>
  <div class="pan">
    <div class="pan__head">
      <span class="pan__mark">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M7 18a4 4 0 0 1 .6-7.96A5.5 5.5 0 0 1 18 11.5a3.5 3.5 0 0 1-.5 6.5z" />
          <path d="M12 12.5v5m0 0l-2-2m2 2l2-2" />
        </svg>
      </span>

      <span class="pan__text">
        <span class="pan__title">
          {{ text.pan.title }}
          <span class="pan__status" :data-tone="LINK_STATUS[status].tone">{{ LINK_STATUS[status].label }}</span>
        </span>
        <span class="pan__sub">{{ text.pan.sub }}</span>
      </span>

      <span class="pan__code">
        <span class="pan__code-label">{{ text.pan.code }}</span>
        <span class="pan__code-value">{{ resource.panCode }}</span>
      </span>
    </div>

    <div class="pan__body">
      <a class="btn" :href="resource.panUrl" target="_blank" rel="noreferrer">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M14 5h5v5M19 5l-7 7" />
          <path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
        </svg>
        <span>{{ text.pan.open }}</span>
      </a>

      <button class="btn btn--ghost" type="button" @click="copy(resource.panUrl, text.pan.labels.url)">
        <span>{{ text.pan.copyUrl }}</span>
      </button>
      <button class="btn btn--ghost" type="button" @click="copy(resource.panCode, text.pan.labels.code)">
        <span>{{ text.pan.copyCode }}</span>
      </button>

      <span v-if="hint" class="pan__hint">{{ hint }}</span>
      <span v-else-if="checkedText()" class="pan__hint">{{ checkedText() }}</span>
    </div>
  </div>
</template>

<style scoped lang="less">
.pan {
  margin-top: 22px;
  padding: 16px 18px;
  border: 1px solid var(--lib-color-primary-line);
  border-radius: var(--lib-radius-md);
  background: linear-gradient(180deg, var(--lib-color-primary-soft), transparent 78%), var(--lib-color-panel);
}

.pan__head {
  display: flex;
  align-items: center;
  gap: 11px;
}

.pan__mark {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background-color: var(--lib-color-primary);
  color: var(--lib-color-primary-contrast);

  svg {
    width: 18px;
    height: 18px;
  }
}

.pan__text {
  display: flex;
  flex-direction: column;
}

.pan__title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 14px;
  font-weight: 620;
}

// 链接状态只有一个圆点和两个字，颜色区分，不加边框免得抢主体
.pan__status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--lib-color-text-muted);
  font-size: 11px;
  font-weight: 400;

  &::before {
    content: "";
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background-color: var(--lib-color-text-muted);
  }

  &[data-tone="ok"] {
    color: var(--lib-color-text-muted);

    &::before {
      background-color: var(--lib-color-ok);
    }
  }

  &[data-tone="warn"] {
    color: var(--lib-color-warn);

    &::before {
      background-color: var(--lib-color-warn);
    }
  }
}

.pan__sub {
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

.pan__code {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-left: auto;
  padding: 4px 9px;
  border: 1px dashed var(--lib-color-primary-line);
  border-radius: 7px;
  background-color: var(--lib-color-bg);
}

.pan__code-label {
  color: var(--lib-color-text-muted);
  font-size: 11px;
}

.pan__code-value {
  color: var(--lib-color-primary);
  font-family: var(--lib-font-mono);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.pan__body {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding-inline: 13px;
  border-radius: 7px;
  background-color: var(--lib-color-primary);
  color: var(--lib-color-primary-contrast);
  font-size: 12.5px;
  line-height: 1;

  &:hover {
    background-color: var(--lib-color-primary-hover);
  }

  svg {
    width: 14px;
    height: 14px;
  }
}

.btn--ghost {
  border: 1px solid var(--lib-color-line);
  background-color: transparent;
  color: var(--lib-color-text-secondary);

  &:hover {
    border-color: var(--lib-color-primary-line);
    background-color: transparent;
    color: var(--lib-color-text);
  }
}

.pan__hint {
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}

@media (max-width: 767px) {
  .pan__code {
    margin-left: 0;
  }
}
</style>
