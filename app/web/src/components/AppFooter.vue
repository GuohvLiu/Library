<script setup lang="ts">
import BrandMark from "./BrandMark.vue";
</script>

<template>
  <footer class="footer">
    <div class="footer__inner">
      <div class="footer__about">
        <div class="footer__brand">
          <span class="footer__mark"><BrandMark /></span>
          <span class="footer__word">library</span>
        </div>
        <p class="footer__desc">项目放在同一个域名下，靠目录分开。没有账号，也没有付费墙。</p>
      </div>
      <p class="footer__copy">内容以 CC BY-NC-SA 4.0 发布 · 托管于 Cloudflare</p>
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
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 24px;
  max-width: var(--lib-content-width);
  margin: 0 auto;
  padding: 32px 28px;
}

.footer__brand {
  display: flex;
  align-items: center;
  gap: 8px;
}

.footer__mark {
  display: block;
  width: 18px;
  height: 18px;
  color: var(--lib-color-primary);
}

.footer__word {
  font-size: 14.5px;
  font-weight: 620;
}

.footer__desc {
  max-width: 30em;
  margin-top: 10px;
  color: var(--lib-color-text-muted);
  font-size: 12.5px;
  line-height: 1.8;
}

.footer__copy {
  margin-left: auto;
  color: var(--lib-color-text-muted);
  font-size: 11.5px;
}
</style>
