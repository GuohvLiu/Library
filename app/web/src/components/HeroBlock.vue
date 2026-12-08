<script setup lang="ts">
import KnowledgeSky from "./KnowledgeSky.vue";

defineProps<{
  eyebrow: string;
  title: string;
  desc: string;
  stats: { value: string; label: string }[];
  points: number;
}>();
</script>

<template>
  <section class="hero">
    <div class="hero__sky">
      <KnowledgeSky :points="points" :from="0.5" :to="0.99" :top="0.1" :bottom="0.94" />
    </div>

    <div class="hero__main">
      <span class="hero__eyebrow">{{ eyebrow }}</span>
      <h1 class="hero__title">{{ title }}</h1>
      <p class="hero__desc">{{ desc }}</p>
      <div class="hero__stats">
        <div v-for="item in stats" :key="item.label" class="stat">
          <span class="stat__value">{{ item.value }}</span>
          <span class="stat__label">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="less">
.hero {
  position: relative;
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 72px 28px 44px;
}

// 星图铺满首屏，靠遮罩往文字那边淡出，边界不出现硬边
.hero__sky {
  position: absolute;
  inset: 0;
  pointer-events: none;
  mask-image: radial-gradient(128% 118% at 70% 44%, #000 44%, transparent 88%);
  -webkit-mask-image: radial-gradient(128% 118% at 70% 44%, #000 44%, transparent 88%);
}

.hero__main {
  position: relative;
  z-index: 1;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px;
  border: 1px solid var(--lib-color-primary-line);
  border-radius: 99px;
  background-color: var(--lib-color-primary-soft);
  color: var(--lib-color-primary);
  font-size: 12px;

  &::before {
    content: "";
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background-color: currentColor;
  }
}

.hero__title {
  max-width: 16em;
  margin-top: 22px;
  font-size: 44px;
  font-weight: 680;
  line-height: 1.14;
  letter-spacing: -0.028em;
}

.hero__desc {
  max-width: 34em;
  margin-top: 14px;
  color: var(--lib-color-text-secondary);
  line-height: 1.75;
}

.hero__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 34px;
  margin-top: 36px;
}

.stat__value {
  display: block;
  font-size: 19px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.stat__label {
  display: block;
  margin-top: 1px;
  color: var(--lib-color-text-muted);
  font-size: 12px;
}

@media (max-width: 767px) {
  .hero {
    padding: 44px 16px 32px;
  }

  .hero__sky {
    mask-image: radial-gradient(130% 80% at 66% 32%, #000 26%, transparent 76%);
    -webkit-mask-image: radial-gradient(130% 80% at 66% 32%, #000 26%, transparent 76%);
    opacity: 0.75;
  }

  .hero__title {
    font-size: 30px;
    letter-spacing: -0.02em;
  }

  .hero__stats {
    gap: 24px;
    margin-top: 28px;
  }
}
</style>
