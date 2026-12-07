// 打开浮层时锁滚动：滚动条一消失页面会瞬间变宽，把这段宽度补回根节点，布局才不会抖
export function lockScroll() {
  const root = document.documentElement;
  const gap = window.innerWidth - root.clientWidth;

  root.style.overflow = "hidden";
  if (gap > 0) root.style.paddingRight = `${gap}px`;
}

export function unlockScroll() {
  const root = document.documentElement;
  root.style.overflow = "";
  root.style.paddingRight = "";
}