import type { Category, Resource, SearchShard, TreasureIndex } from "../types/content";
import { once, readJson } from "./request";

export const loadTreasureIndex = () => once("treasure:index", () => readJson<TreasureIndex>("treasure/index.json"));

export const loadCategory = (id: string) =>
  once(`treasure:category:${id}`, () => readJson<Category>(`treasure/${id}/list.json`));

export const loadResource = (id: string, order: string) =>
  once(`treasure:resource:${id}/${order}`, () => readJson<Resource>(`treasure/${id}/${order}.json`));

export const loadTreasureShard = (id: string) =>
  once(`search:treasure:${id}`, () => readJson<SearchShard>(`search/treasure-${id}.json`));
