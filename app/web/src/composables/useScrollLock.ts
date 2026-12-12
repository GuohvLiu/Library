// 浮层打开时不改 overflow：滚动条一消失整页会横挪一格，关掉再挪回来，看着就是抖
// 改成拦滚轮和滑动；浮层里面本身能滚的那块放行
const LISTEN: AddEventListenerOptions = { passive: false };

let locks = 0;

function scrollableIn(target: EventTarget | null): boolean {
  let node = target instanceof Element ? target : null;

  while (node && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node);
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) return true;
    node = node.parentElement;
  }

  return false;
}

function hold(event: Event) {
  if (locks > 0 && !scrollableIn(event.target)) event.preventDefault();
}

export function lockScroll() {
  if (locks === 0) {
    window.addEventListener("wheel", hold, LISTEN);
    window.addEventListener("touchmove", hold, LISTEN);
  }

  locks += 1;
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks > 0) return;

  window.removeEventListener("wheel", hold, LISTEN);
  window.removeEventListener("touchmove", hold, LISTEN);
}