// 条目的链接检测结果只有两种：没有记录的按有效算，只有脚本明确判死才显示失效
export const LINK_STATUS = {
  valid: { label: "有效", tone: "ok" },
  dead: { label: "失效", tone: "warn" }
} as const;

export type LinkStatus = keyof typeof LINK_STATUS;

// 书和分类卡片顶上那枚状态标，键就是 manifest 里 status 的原文
// 换文案改 label，换样子改 tone；各样子的配色在 styles/tokens.css 的 --lib-status-* 里
export type BookStatusTone = "done" | "live" | "todo" | "wip" | "collect" | "plain";

export interface BookStatusStyle {
  label: string;
  tone: BookStatusTone;
}

export const BOOK_STATUS: Record<string, BookStatusStyle> = {
  已完结: { label: "已完结", tone: "done" },
  连载中: { label: "连载中", tone: "live" },
  待整理: { label: "待整理", tone: "todo" },
  整理中: { label: "整理中", tone: "wip" },
  持续收录: { label: "持续收录", tone: "collect" }
};

// 没登记过的状态不报错，按普通样式原样显示，方便随手试新词
export function bookStatusOf(status?: string): BookStatusStyle | null {
  if (!status) return null;

  return BOOK_STATUS[status] ?? { label: status, tone: "plain" };
}