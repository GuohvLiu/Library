// 全书状态只有三种，卡片上带文字徽章，书页只用它决定"还在写"还是"已完结"
export const BOOK_STATUS = {
  writing: { label: "连载中" },
  done: { label: "已完结" },
  planned: { label: "待定" }
} as const;

export type BookStatus = keyof typeof BOOK_STATUS;

// manifest 里写错状态值不该让整张卡塌掉，认成"连载中"最不容易误导读者
export function bookStatusLabel(status: string): string {
  return BOOK_STATUS[status as BookStatus]?.label ?? BOOK_STATUS.writing.label;
}

// 珍藏资源的链接检测结果只有两种：没有记录的按有效算，只有脚本明确判死才显示失效
export const LINK_STATUS = {
  valid: { label: "有效", tone: "ok" },
  dead: { label: "失效", tone: "warn" }
} as const;

export type LinkStatus = keyof typeof LINK_STATUS;