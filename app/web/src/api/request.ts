import { text } from "../config/text";

// 两种失败要分开：文件真缺了和产物没生成，章节页给的说法不一样
export type ContentErrorKind = "missing" | "page";

export class ContentError extends Error {
  readonly kind: ContentErrorKind;

  constructor(kind: ContentErrorKind) {
    super(text.common.readFailed);
    this.name = "ContentError";
    this.kind = kind;
  }
}

// 取数只有一处出口：路径拼错、产物没生成，都在这里拦下来
export async function readJson<T>(path: string): Promise<T> {
  const response = await fetch(`/content/${path}`);
  if (!response.ok) throw new ContentError("missing");

  // 产物没生成时，开发服务器会把 index.html 当成功返回，这里提前拦住
  const type = response.headers.get("content-type") ?? "";
  if (type.includes("text/html")) throw new ContentError("page");

  return response.json() as Promise<T>;
}

// 同一份 json 在路由之间会被反复取用，命中一次就留着，失败不留在表里
const cache = new Map<string, Promise<unknown>>();

export function once<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = cache.get(key) as Promise<T> | undefined;
  if (hit) return hit;

  const task = loader().catch((cause) => {
    cache.delete(key);
    throw cause;
  });

  cache.set(key, task);
  return task;
}