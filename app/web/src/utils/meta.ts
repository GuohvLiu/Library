// 标题不在这里拼品牌名，谁在页面上谁知道上下文，只负责写进去
export function setPageMeta(title: string, description?: string) {
  document.title = title;

  if (!description) return;

  const tag = document.querySelector('meta[name="description"]');
  if (tag) tag.setAttribute("content", description);
}