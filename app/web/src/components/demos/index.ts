import type { Component } from "vue";
import ContainerSwitch from "./ContainerSwitch.vue";
import D1Batch from "./D1Batch.vue";

// key 与正文里 :::demo 的 id 对应，错一个字就挂不上，会退回虚线占位
export const demos = new Map<string, Component>([
  ["b01-containers", ContainerSwitch],
  ["b03-d1-batch", D1Batch]
]);