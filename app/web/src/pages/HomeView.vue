<script setup lang="ts">
import { RouterLink } from "vue-router";
import ProjectCard from "../components/ProjectCard.vue";
import { projects, updates } from "../data/site";

const stats = [
  { value: "1", label: "个项目" },
  { value: "44", label: "章规划" },
  { value: "12.07", label: "建站" }
];
</script>

<template>
  <section class="hero">
    <span class="hero__eyebrow">开源 · 免登录 · 全站可读</span>
    <h1 class="hero__title">把经验一本一本摆上书架</h1>
    <p class="hero__desc">
      每个项目都可以书写出一本厚重的书：先讲清楚为什么这么做，再给能跑起来的代码，最后留一个线上能点的演示。
    </p>
    <div class="hero__stats">
      <div v-for="item in stats" :key="item.label" class="stat">
        <span class="stat__value">{{ item.value }}</span>
        <span class="stat__label">{{ item.label }}</span>
      </div>
    </div>
  </section>

  <section id="projects" class="section">
    <div class="section__head">
      <h2 class="section__title">项目</h2>
      <span class="section__meta">1 个连载中</span>
    </div>
    <div class="grid">
      <ProjectCard v-for="item in projects" :key="item.id" :project="item" />
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2 class="section__title">最近更新</h2>
    </div>
    <div class="rows">
      <RouterLink v-for="item in updates" :key="item.title" class="row" to="/cloud-shelf">
        <span class="row__date">{{ item.date }}</span>
        <span class="row__title">{{ item.title }}</span>
        <span class="row__project">{{ item.project }}</span>
      </RouterLink>
    </div>
  </section>
</template>

<style scoped lang="less">
.hero {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 72px 28px 44px;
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

.section {
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 0 28px 56px;
}

.section__head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}

.section__title {
  font-size: 15px;
  font-weight: 600;
}

.section__meta {
  color: var(--lib-color-text-muted);
  font-size: 12px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.rows {
  border-top: 1px solid var(--lib-color-line);
}

.row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 8px;
  border-bottom: 1px solid var(--lib-color-line);
  font-size: 13.5px;
  transition: background-color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg-soft);
  }
}

.row__date {
  flex: none;
  width: 42px;
  color: var(--lib-color-text-muted);
  font-family: var(--lib-font-mono);
  font-size: 11.5px;
}

.row__title {
  overflow: hidden;
  color: var(--lib-color-text-secondary);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.row__project {
  flex: none;
  margin-left: auto;
  padding: 1px 6px;
  border: 1px solid var(--lib-color-line);
  border-radius: 5px;
  color: var(--lib-color-text-muted);
  font-size: 11px;
}

@media (max-width: 1023px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 767px) {
  .hero {
    padding: 44px 16px 32px;
  }

  .hero__title {
    font-size: 30px;
    letter-spacing: -0.02em;
  }

  .hero__stats {
    gap: 24px;
    margin-top: 28px;
  }

  .section {
    padding: 0 16px 40px;
  }

  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
