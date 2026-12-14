<script setup lang="ts">
import { RouterLink } from "vue-router";
import BrandMark from "./BrandMark.vue";
import FriendIcon from "./FriendIcon.vue";
import { site } from "../config/site";
import { text } from "../config/text";

const year = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div class="footer__inner">
      <div class="footer__about">
        <RouterLink class="footer__brand" to="/">
          <span class="footer__mark"><BrandMark /></span>
          <span class="footer__word">{{ site.wordmark }}</span>
        </RouterLink>
        <span class="footer__desc">{{ text.footer.tagline }}</span>
      </div>

      <p class="footer__base">
        <span>{{ text.footer.copyright(year) }}</span>
        <span class="footer__dot">·</span>
        <span>{{ text.footer.contentLicense }}</span>
        <span class="footer__dot">·</span>
        <span>{{ text.footer.hosting }}</span>
      </p>

      <div class="footer__links">
        <a
          class="footer__icon"
          :href="site.links.github"
          target="_blank"
          rel="noreferrer"
          :aria-label="text.footer.links.github"
          :data-tip="text.footer.links.github"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M12 .8A11.2 11.2 0 0 0 8.5 22.6c.6.1.8-.3.8-.6v-2c-3.1.7-3.8-1.5-3.8-1.5-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.2.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.4.1-2.9 0 0 .9-.3 3.1 1.1a10.8 10.8 0 0 1 5.6 0c2.1-1.4 3.1-1.1 3.1-1.1.6 1.5.2 2.6.1 2.9.7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.2-5.1 5.5.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.2 11.2 0 0 0 12 .8Z"
            />
          </svg>
        </a>

        <a
          class="footer__icon"
          :href="site.links.repo"
          target="_blank"
          rel="noreferrer"
          :aria-label="text.footer.links.source"
          :data-tip="text.footer.links.source"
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

        <a
          v-for="friend in site.friends"
          :key="friend.url"
          class="footer__icon"
          :href="friend.url"
          target="_blank"
          rel="noreferrer"
          :aria-label="friend.name"
          :data-tip="friend.name"
        >
          <FriendIcon :name="friend.icon" />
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
  gap: 18px;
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
  position: relative;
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

  /* 名字平时收起来，指上去才浮出来 */
  &::after {
    content: attr(data-tip);
    position: absolute;
    bottom: calc(100% + 8px);
    left: 50%;
    padding: 3px 7px;
    border-radius: 4px;
    background-color: var(--lib-color-text);
    color: var(--lib-color-bg);
    font-size: 11px;
    line-height: 1.4;
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transform: translate(-50%, 2px);
    transition:
      opacity 0.15s,
      transform 0.15s;
  }

  &:hover::after {
    opacity: 1;
    transform: translate(-50%, 0);
  }

  /* 最右一个贴着页边，气泡改左对齐免得顶出去 */
  &:last-of-type::after {
    left: auto;
    right: 0;
    transform: translate(0, 2px);
  }

  &:last-of-type:hover::after {
    transform: translate(0, 0);
  }
}

@media (max-width: 1180px) {
  .footer__desc {
    display: none;
  }

  .footer__base {
    white-space: normal;
  }
}

@media (max-width: 900px) {
  .footer__inner {
    flex-wrap: wrap;
    gap: 8px 16px;
  }

  .footer__base {
    order: 3;
    margin-left: 0;
  }

  .footer__links {
    order: 4;
    margin-left: auto;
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
    order: 0;
    flex-wrap: wrap;
    gap: 6px;
  }

  .footer__links {
    order: 0;
    align-self: flex-end;
    margin-left: 0;
  }
}
</style>