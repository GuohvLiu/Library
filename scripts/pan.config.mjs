// 网盘里的根目录。改名只改这一行
export const PAN_ROOT = process.env.PAN_ROOT || "/02-珍藏馆";

// 建分享之间的间隔，毫秒。慢一点更稳
export const SHARE_GAP = 1000;

// 额外跳过的后缀，默认什么都不挡
export const SKIP_EXT = [];