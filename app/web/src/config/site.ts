import raw from "../../site.json";

// site.json 是站点身份的唯一来源：vite 配置读它填 index.html、manifest 与 sw，
// 页面读它取品牌名、外链和许可，两边看到的永远是同一份
export const site = raw;