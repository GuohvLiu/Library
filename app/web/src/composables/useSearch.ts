import { ref } from "vue";

// 弹层只有一份，开关状态放模块里，顶栏和首页改的是同一个开关
const isOpen = ref(false);
const pendingKeyword = ref("");

export function useSearch() {
  function openSearch(keyword = "") {
    pendingKeyword.value = keyword;
    isOpen.value = true;
  }

  function closeSearch() {
    isOpen.value = false;
  }

  return { isOpen, pendingKeyword, openSearch, closeSearch };
}