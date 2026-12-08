// 取数只有一处出口：路径拼错、产物没生成，都在这里报同一句中文
export async function readJson<T>(path: string): Promise<T> {
  const response = await fetch(`/content/${path}`);
  if (!response.ok) {
    throw new Error(`读不到 /content/${path}（${response.status}）`);
  }

  // 产物没生成时，开发服务器会把 index.html 当成功返回，这里提前拦住
  const type = response.headers.get("content-type") ?? "";
  if (type.includes("text/html")) {
    throw new Error(`/content/${path} 返回的是首页而不是数据（这份文件不存在，或者还没跑过 npm run build:content）`);
  }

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
