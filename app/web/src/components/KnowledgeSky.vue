<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = withDefaults(
  defineProps<{
    points?: number;
    stars?: number;
    from?: number;
    to?: number;
    top?: number;
    bottom?: number;
  }>(),
  { points: 0, stars: 56, from: 0.12, to: 0.88, top: 0.3, bottom: 0.7 }
);

interface Star {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
  base: number;
  amp: number;
  sway: number;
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

// 星座走一条折线：先向右探，再下探一个谷，翻上去，然后长段斜落，末了带一个小回勾
const SKY_PATH: Array<[number, number]> = [
  [0.0, 0.06],
  [0.13, 0.04],
  [0.21, 0.12],
  [0.33, 0.22],
  [0.37, 0.14],
  [0.45, 0.04],
  [0.48, 0.2],
  [0.47, 0.48],
  [0.42, 0.56],
  [0.58, 0.54],
  [0.75, 0.44],
  [0.96, 0.34],
  [0.98, 0.54],
  [0.96, 0.78],
  [0.9, 0.92],
  [1.0, 0.86]
];

// 折线各段的长度先摊平，亮星才能按等距落在线上，不会挤在拐角
function pathLengths() {
  const total = [0];
  for (let index = 1; index < SKY_PATH.length; index += 1) {
    const [x0, y0] = SKY_PATH[index - 1];
    const [x1, y1] = SKY_PATH[index];
    total.push(total[index - 1] + Math.hypot(x1 - x0, y1 - y0));
  }
  return total;
}

// 按 0 到 1 的进度取折线上的点，落在哪一段就在哪一段里插值
function pointAt(progress: number, lengths: number[]) {
  const end = lengths[lengths.length - 1];
  const target = Math.min(Math.max(progress, 0), 1) * end;

  for (let index = 1; index < lengths.length; index += 1) {
    if (target > lengths[index]) continue;

    const span = lengths[index] - lengths[index - 1] || 1;
    const step = (target - lengths[index - 1]) / span;
    const [x0, y0] = SKY_PATH[index - 1];
    const [x1, y1] = SKY_PATH[index];
    return { x: x0 + (x1 - x0) * step, y: y0 + (y1 - y0) * step };
  }

  const [x, y] = SKY_PATH[SKY_PATH.length - 1];
  return { x, y };
}

function buildSky() {
  bright.length = 0;
  dim.length = 0;

  const next = random(20261207);
  const count = Math.min(Math.max(props.points, 3), 12);

  const spanX = props.to - props.from;
  const spanY = props.bottom - props.top;
  const lengths = pathLengths();

  for (let index = 0; index < count; index += 1) {
    const point = pointAt(count === 1 ? 0.5 : index / (count - 1), lengths);

    bright.push({
      x: props.from + point.x * spanX + (next() - 0.5) * 0.012,
      y: props.top + point.y * spanY + (next() - 0.5) * 0.012,
      radius: 2 + next() * 0.9,
      phase: next() * Math.PI * 2,
      speed: 0.55 + next() * 0.6,
      base: 0.62,
      amp: 0.38,
      sway: 0.008 + next() * 0.01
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
      speed: 0.25 + next() * 0.4,
      base: 0.16,
      amp: 0.16,
      sway: 0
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

// 星星在小范围里漂，连线跟着端点一起动，整片星座就有了呼吸感
function position(star: Star, seconds: number) {
  const drift = star.sway;
  const x = star.x + (drift ? Math.sin(seconds * star.speed * 0.55 + star.phase) * drift : 0);
  const y = star.y + (drift ? Math.cos(seconds * star.speed * 0.42 + star.phase * 1.3) * drift * 0.8 : 0);

  return { x: x * width, y: y * height };
}

function paintStar(star: Star, seconds: number, glow: boolean) {
  if (!ctx) return;

  const alpha = star.base + star.amp * Math.sin(seconds * star.speed + star.phase);
  const { x, y } = position(star, seconds);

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

  // 星座连线：顺着折线一颗接一颗，拐角自然露出来
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.72 + Math.sin(seconds * 0.4) * 0.22;
  ctx.beginPath();

  for (let index = 0; index < bright.length - 1; index += 1) {
    const from = position(bright[index], seconds);
    ctx.moveTo(from.x, from.y);

    const next = position(bright[index + 1], seconds);
    ctx.lineTo(next.x, next.y);
  }

  ctx.stroke();
  ctx.globalAlpha = 1;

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
  () => [props.points, props.from, props.to, props.top, props.bottom],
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
