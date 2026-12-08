import { text } from "../config/text";

// 卡片和列表只显示月日，年份占地方又没有信息量
export function monthDay(date: string): string {
  const [, month, day] = (date ?? "").split("-");
  return month && day ? `${month}.${day}` : "";
}

// 没有日期就说"待更新"，别在模板里写三元
export function updatedLabel(date: string): string {
  const value = monthDay(date);
  return value ? text.card.updated(value) : text.card.pending;
}