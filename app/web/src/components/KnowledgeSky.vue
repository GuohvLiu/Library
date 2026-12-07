<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    points?: number;
    stars?: number;
    from?: number;
    to?: number;
  }>(),
  { points: 0, stars: 56, from: 0.12, to: 0.88 }
);

interface Star {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
  base: number;
  amp: number;
}

const host = ref<HTMLCanvasElement | null>(null);

const bright: Star[] = [];
const dim: Star[] = [];
const palette = { star: "", line: "" };

let ctx: CanvasRenderingContext2D | null = null;
let width = 0;
let height = 0;
let frameId = 0;
let startedAt = 0;
let resizeObserver: ResizeObserver | null = null;
let screenObserver: IntersectionObserver | null = null;
let themeWatcher: MutationObserver | null = null;
let motionQuery: MediaQueryList | null = null;

// 固定种子，刷新时星空不会重新洗牌
function random(seed: number) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSky() {
  bright.length = 0;
  dim.length = 0;

  const next = random(20261207);
  const count = Math.min(Math.max(props.points, 3), 12);

  // 亮星沿着一条起伏的带子铺开，连起来才像星座；落点由 from/to 决定，可以只占画面的一段
  for (let index = 0; index < count; index += 1) {
    const step = count === 1 ? 0.5 : index / (count - 1);
    bright.push({
      x: props.from + step * (props.to - props.from) + (next() - 0.5) * 0.05,
      y: 0.5 + Math.sin(step * Math.PI * 1.6 + 0.7) * 0.21 + (next() - 0.5) * 0.05,
      radius: 2 + next() * 0.8,
      phase: next() * Math.PI * 2,
      speed: 0.5 + next() * 0.5,
      base: 0.62,
      amp: 0.34
    });
  }

  // 背景碎星只做密度，离亮星太近的就丢掉，免得糊住星座
  for (let index = 0; index < props.stars; index += 1) {
    const x = next();
    const y = next();
    if (bright.some((star) => Math.hypot(star.x - x, star.y - y) < 0.09)) continue;

    dim.push({
      x,
      y,
      radius: 0.7 + next() * 0.7,
      phase: next() * Math.PI * 2,
      speed: 0.25 + next() * 0.35,
      base: 0.16,
      amp: 0.14
    });
  }
}

// 颜色只在 tokens 里定义，这里读一次，主题一换再读一次
function readPalette() {
  const element = host.value;
  if (!element) return;

  const style = getComputedStyle(element);
  palette.star = style.getPropertyValue("--lib-sky-star").trim() || "rgba(142, 166, 255, 0.9)";
  palette.line = style.getPropertyValue("--lib-sky-line").trim() || "rgba(142, 166, 255, 0.25)";
}

function resize() {
  const element = host.value;
  if (!element || !ctx) return;

  const ratio = window.devicePixelRatio || 1;
  width = element.clientWidth;
  height = element.clientHeight;

  element.width = Math.round(width * ratio);
  element.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function paintStar(star: Star, seconds: number, glow: boolean) {
  if (!ctx) return;

  const alpha = star.base + star.amp * Math.sin(seconds * star.speed + star.phase);
  const x = star.x * width;
  const y = star.y * height;

  ctx.globalAlpha = Math.max(alpha, 0.04);
  ctx.beginPath();
  ctx.arc(x, y, star.radius, 0, Math.PI * 2);
  ctx.fill();

  if (!glow) return;

  // 亮星外面套一圈很淡的光，暗星不画这一层，省下大半绘制
  ctx.globalAlpha = Math.max(alpha, 0) * 0.13;
  ctx.beginPath();
  ctx.arc(x, y, star.radius * 4.2, 0, Math.PI * 2);
  ctx.fill();
}

function paint(seconds: number) {
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);

  // 星座连线：相邻两颗必连，每隔一颗补一根长线，形状不至于太规整
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 1;
  ctx.beginPath();

  for (let index = 0; index < bright.length - 1; index += 1) {
    const from = bright[index];
    ctx.moveTo(from.x * width, from.y * height);

    const next = bright[index + 1];
    ctx.lineTo(next.x * width, next.y * height);

    const far = bright[index + 3];
    if (index % 2 === 0 && far) {
      ctx.moveTo(from.x * width, from.y * height);
      ctx.lineTo(far.x * width, far.y * height);
    }
  }

  ctx.stroke();

  ctx.fillStyle = palette.star;
  for (const star of dim) paintStar(star, seconds, false);
  for (const star of bright) paintStar(star, seconds, true);

  ctx.globalAlpha = 1;
}

function tick(now: number) {
  paint((now - startedAt) / 1000);
  frameId = requestAnimationFrame(tick);
}

function stop() {
  cancelAnimationFrame(frameId);
  frameId = 0;
}

function start() {
  if (frameId || motionQuery?.matches) return;
  startedAt = performance.now();
  frameId = requestAnimationFrame(tick);
}

onMounted(() => {
  const element = host.value;
  if (!element) return;

  ctx = element.getContext("2d");
  if (!ctx) return;

  buildSky();
  readPalette();
  resize();

  motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (motionQuery.matches) {
    paint(0);
  } else {
    start();
  }

  resizeObserver = new ResizeObserver(() => {
    resize();
    if (motionQuery?.matches) paint(0);
  });
  resizeObserver.observe(element);

  // 滚出首页的首屏就停掉，别让一块看不见的画布一直跑帧
  screenObserver = new IntersectionObserver((entries) => {
    if (entries[0]?.isIntersecting) {
      start();
    } else {
      stop();
    }
  });
  screenObserver.observe(element);

  themeWatcher = new MutationObserver(() => {
    readPalette();
    if (motionQuery?.matches) paint(0);
  });
  themeWatcher.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });
});

watch(
  () => props.points,
  () => {
    buildSky();
    if (!frameId) paint(0);
  }
);

onBeforeUnmount(() => {
  stop();
  resizeObserver?.disconnect();
  screenObserver?.disconnect();
  themeWatcher?.disconnect();
});
</script>

<template>
  <canvas ref="host" class="sky" aria-hidden="true" />
</template>

<style scoped lang="less">
.sky {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
