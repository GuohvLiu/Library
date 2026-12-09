// 条目的链接检测结果只有两种：没有记录的按有效算，只有脚本明确判死才显示失效
export const LINK_STATUS = {
  valid: { label: "有效", tone: "ok" },
  dead: { label: "失效", tone: "warn" }
} as const;

export type LinkStatus = keyof typeof LINK_STATUS;