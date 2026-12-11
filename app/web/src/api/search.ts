import type { SearchCatalog, SearchSource } from "../types/content";
import { loadNotesShard } from "./notes";
import { once, readJson } from "./request";
import { loadTreasureShard } from "./treasure";

const loadCatalog = () => once("search:catalog", () => readJson<SearchCatalog>("search/index.json"));

// 检索要跨两棵树比对，分片按 scope 各取各的，取回来再并成一份
export async function loadSearchSources(): Promise<SearchSource[]> {
  const catalog = await loadCatalog();

  const shards = await Promise.all(
    catalog.sources.map((source) => (source.scope === "notes" ? loadNotesShard(source.id) : loadTreasureShard(source.id)))
  );

  return shards.flatMap((shard) => shard.docs.map((doc) => ({ ...doc, group: shard.name })));
}
