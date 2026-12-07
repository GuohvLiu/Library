<script setup lang="ts">
import { RouterLink } from "vue-router";
import BrandMark from "./BrandMark.vue";
</script>

<template>
  <footer class="footer">
    <div class="footer__inner">
      <div class="footer__about">
        <RouterLink class="footer__brand" to="/">
          <span class="footer__mark"><BrandMark /></span>
          <span class="footer__word">library</span>
        </RouterLink>
        <span class="footer__desc">Guohv 的开源技术书架</span>
      </div>

      <p class="footer__base">
        <span>© 2026 library</span>
        <span class="footer__dot">·</span>
        <span>内容以 CC BY-NC-SA 4.0 发布</span>
        <span class="footer__dot">·</span>
        <span>源码存放 Github | 托管于 Cloudflare</span>
      </p>

      <div class="footer__links">
        <a
          class="footer__icon"
          href="https://blog.guohv.com"
          target="_blank"
          rel="noreferrer"
          aria-label="博客"
          title="博客"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">
            <circle cx="12" cy="12" r="8.6" />
            <path d="M3.6 9.4h16.8M3.6 14.6h16.8" />
            <path d="M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6s-1.2 6.2-3.6 8.6c-2.4-2.4-3.6-5.3-3.6-8.6S9.6 5.8 12 3.4Z" />
          </svg>
        </a>

        <a
          class="footer__icon"
          href="https://github.com/GuohvLiu"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          title="GitHub"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M12 .8A11.2 11.2 0 0 0 8.5 22.6c.6.1.8-.3.8-.6v-2c-3.1.7-3.8-1.5-3.8-1.5-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-2.9 0 0 .9-.3 3.1 1.1a10.8 10.8 0 0 1 5.6 0c2.1-1.4 3.1-1.1 3.1-1.1.6 1.5.2 2.6.1 2.9.7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.2-5.1 5.5.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.2 11.2 0 0 0 12 .8Z"
            />
          </svg>
        </a>

        <a
          class="footer__icon"
          href="https://github.com/GuohvLiu/Library"
          target="_blank"
          rel="noreferrer"
          aria-label="源码"
          title="源码"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M9 7 4 12l5 5M15 7l5 5-5 5" />
          </svg>
        </a>
      </div>
    </div>
  </footer>
</template>

<style scoped lang="less">
.footer {
  border-top: 1px solid var(--lib-color-line);
  background-color: var(--lib-color-bg-soft);
}

.footer__inner {
  display: flex;
  align-items: center;
  gap: 20px;
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 12px 28px;
}

.footer__about {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.footer__brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
}

.footer__mark {
  display: block;
  width: 19px;
  height: 19px;
  color: var(--lib-color-primary);
}

.footer__word {
  font-size: 14.5px;
  font-weight: 640;
  line-height: 1;
  letter-spacing: -0.015em;
}

.footer__desc {
  overflow: hidden;
  padding-left: 14px;
  border-left: 1px solid var(--lib-color-line-strong);
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.footer__base {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-left: auto;
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
  white-space: nowrap;
}

.footer__dot {
  opacity: 0.6;
}

.footer__links {
  display: flex;
  align-items: center;
  gap: 2px;
}

.footer__icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--lib-radius-sm);
  color: var(--lib-color-text-muted);
  transition:
    background-color 0.15s,
    color 0.15s;

  &:hover {
    background-color: var(--lib-color-bg);
    color: var(--lib-color-primary);
  }

  svg {
    width: 16px;
    height: 16px;
  }
}

@media (max-width: 1100px) {
  .footer__desc {
    display: none;
  }

  .footer__base {
    white-space: normal;
  }
}

@media (max-width: 767px) {
  .footer__inner {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 16px 14px;
  }

  .footer__base {
    margin-left: 0;
    flex-wrap: wrap;
    gap: 6px;
  }

  .footer__links {
    align-self: flex-end;
  }
}
</style>
