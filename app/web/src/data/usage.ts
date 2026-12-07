export interface Meter {
  label: string;
  value: string;
  total: string;
  percent: number;
}

export interface Usage {
  updatedAt: string;
  meters: Meter[];
  requests: { date: string; value: number }[];
}

// 首页底部的用量快照，真实数据接上之前先按这个形状展示
export const usage: Usage = {
  updatedAt: "12.07 06:00",
  meters: [
    { label: "Workers 请求", value: "12,480", total: "/ 100,000", percent: 12.5 },
    { label: "D1 行读", value: "82,340", total: "/ 5,000,000", percent: 1.6 },
    { label: "D1 行写", value: "1,240", total: "/ 100,000", percent: 1.2 },
    { label: "R2 存储", value: "0.42 GB", total: "/ 10 GB", percent: 4.2 }
  ],
  requests: [
    { date: "12.01", value: 7420 },
    { date: "12.02", value: 8110 },
    { date: "12.03", value: 9860 },
    { date: "12.04", value: 9030 },
    { date: "12.05", value: 11240 },
    { date: "12.06", value: 11890 },
    { date: "12.07", value: 12480 }
  ]
};
