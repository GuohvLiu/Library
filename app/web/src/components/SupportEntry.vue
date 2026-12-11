<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { text } from "../config/text";

withDefaults(defineProps<{ variant?: "bar" | "inline" }>(), { variant: "bar" });

const open = ref(false);

// 翻页键、空格、方向键都会滚页面，弹层开着的时候按下一律吃掉
const SCROLL_KEYS = [" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

function block(event: Event) {
  event.preventDefault();
}

// 不去动 overflow，滚动条留在原地不动，页面才不会横跳
function lock(on: boolean) {
  const method = on ? "addEventListener" : "removeEventListener";
  window[method]("wheel", block, { passive: false });
  window[method]("touchmove", block, { passive: false });
}

function show() {
  open.value = true;
  lock(true);
}

function hide() {
  open.value = false;
  lock(false);
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value) return;

  if (event.key === "Escape") {
    hide();
    return;
  }

  if (!SCROLL_KEYS.includes(event.key)) return;

  const target = event.target as HTMLElement | null;
  if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;

  event.preventDefault();
}

onMounted(() => window.addEventListener("keydown", onKeydown));

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  lock(false);
});
</script>

<template>
  <button v-if="variant === 'bar'" class="tea" type="button" @click="show">{{ text.support.entry }}</button>

  <p v-else class="tea-note">
    {{ text.support.inline }}
    <button class="tea-note__link" type="button" @click="show">{{ text.support.inlineLink }}</button>
  </p>

  <Teleport to="body">
    <Transition name="tea">
      <div v-if="open" class="tea__mask" @click.self="hide">
        <div class="tea__card" role="dialog" aria-modal="true" :aria-label="text.support.title">
          <button class="tea__close" type="button" :aria-label="text.support.close" @click="hide">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          <h2 class="tea__title">{{ text.support.title }}</h2>
          <p class="tea__desc">
            <span v-for="line in text.support.desc" :key="line">{{ line }}</span>
          </p>

          <div class="tea__qr">
            <img src="/img/support-qr.png" :alt="text.support.qrAlt" />
          </div>

          <p class="tea__note">{{ text.support.note }}</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="less">
.tea {
  display: flex;
  align-items: center;
  height: 30px;
  padding-inline: 10px;
  border-radius: 7px;
  color: var(--lib-color-text-secondary);
  font-size: 13.5px;
  line-height: 1;
  white-space: nowrap;
  transition:
    background-color 0.15s,
    color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }
}

// 正文末尾那一行：读完才看得到，不挡阅读
.tea-note {
  max-width: 43rem;
  margin-top: 36px;
  padding-top: 16px;
  border-top: 1px solid var(--lib-color-line);
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  line-height: 1.7;
}

.tea-note__link {
  color: var(--lib-color-primary);
  font-size: 12.5px;
  transition: color 0.15s;

  &:hover {
    color: var(--lib-color-primary-hover);
    text-decoration: underline;
  }
}

.tea__mask {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 24px;
  background-color: rgba(10, 13, 18, 0.46);
}

.tea__card {
  position: relative;
  width: 336px;
  max-width: 100%;
  padding: 26px 26px 20px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-lg);
  background-color: var(--lib-color-panel);
  box-shadow: 0 28px 60px -28px rgba(10, 13, 18, 0.44);
  text-align: center;
}

.tea__title {
  margin: 0;
  font-size: 17px;
  font-weight: 650;
  line-height: 1.4;
  letter-spacing: -0.01em;
}

.tea__desc {
  margin: 9px 0 0;
  color: var(--lib-color-text-secondary);
  font-size: 12.5px;
  line-height: 1.7;

  span {
    display: block;
  }
}

// 深色下这一块始终留白，否则扫码认不出来
.tea__qr {
  width: 196px;
  margin: 18px auto 14px;
  padding: 10px;
  border: 1px solid var(--lib-color-line);
  border-radius: var(--lib-radius-md);
  background-color: #ffffff;

  img {
    display: block;
    width: 100%;
    height: auto;
  }
}

.tea__note {
  margin: 0;
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
  line-height: 1.6;
}

.tea__close {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  color: var(--lib-color-text-muted);
  transition:
    background-color 0.15s,
    color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
    color: var(--lib-color-text);
  }

  svg {
    width: 14px;
    height: 14px;
  }
}

.tea-enter-active,
.tea-leave-active {
  transition: opacity 0.14s ease;
}

.tea-enter-from,
.tea-leave-to {
  opacity: 0;
}

@media (max-width: 420px) {
  .tea__card {
    width: 100%;
    padding: 22px 20px 18px;
  }

  .tea__qr {
    width: 172px;
  }
}
</style>