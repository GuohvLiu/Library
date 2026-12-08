import type { SearchHit, SearchSource } from "../types/content";

// 中文不靠空格分词，按两字滑窗切，短查询原样留一条
export function tokenize(keyword: string): string[] {
  const text = keyword.trim().toLowerCase();
  if (!text) return [];
  if (text.length <= 2) return [text];

  const grams = new Set<string>([text]);

  for (let index = 0; index < text.length - 1; index += 1) {
    const gram = text.slice(index, index + 2).trim();
    if (gram.length === 2) grams.add(gram);
  }

  return [...grams];
}

// 一个词在同一章里出现几十次不代表更相关，数到上限就停
function countIn(text: string, gram: string, cap: number): number {
  let count = 0;
  let from = 0;

  while (count < cap) {
    const at = text.indexOf(gram, from);
    if (at < 0) break;
    count += 1;
    from = at + gram.length;
  }

  return count;
}

const WEIGHT = { title: 60, group: 8, summary: 14, text: 2 };
const SNIPPET_LENGTH = 58;
const BREAKS = "，。；：！？、";
const LEASH = 12;

// 截断线落在词中间会读成错字，起点往后挪到最近的标点，最多让出十几个字
function snapStart(text: string, from: number, ceiling: number): number {
  const stop = Math.min(from + LEASH, ceiling);

  for (let at = from; at < stop; at += 1) {
    if (BREAKS.includes(text[at])) return at + 1;
  }

  return from;
}

// 终点后面紧跟着标点就顺手带上，读起来是整句收尾
function snapEnd(text: string, to: number): number {
  const stop = Math.min(to + LEASH, text.length);

  for (let at = to; at < stop; at += 1) {
    if (BREAKS.includes(text[at])) return at + 1;
  }

  return to;
}

function cutSnippet(text: string, seed: number): string {
  if (seed < 0) {
    const end = snapEnd(text, SNIPPET_LENGTH);
    return text.slice(0, end) + (end < text.length ? "…" : "");
  }

  const from = Math.max(0, seed - 18);
  const start = from > 0 ? snapStart(text, from, seed) : 0;
  const end = snapEnd(text, start + SNIPPET_LENGTH);

  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

export function searchDocs(sources: SearchSource[], keyword: string, limit = 8): SearchHit[] {
  const grams = tokenize(keyword);
  if (!grams.length) return [];

  const phrase = keyword.trim().toLowerCase();
  const hits: SearchHit[] = [];

  for (const doc of sources) {
    const title = doc.title.toLowerCase();
    const summary = doc.summary.toLowerCase();
    const group = doc.group.toLowerCase();
    const text = doc.text.toLowerCase();

    let score = 0;
    let seed = -1;

    for (const gram of grams) {
      if (title.includes(gram)) score += WEIGHT.title;
      if (group.includes(gram)) score += WEIGHT.group;
      score += countIn(summary, gram, 3) * WEIGHT.summary;

      const inText = countIn(text, gram, 6);
      score += inText * WEIGHT.text;

      if (seed < 0 && inText > 0) seed = text.indexOf(gram);
    }

    // 整串连续命中比零散的两字命中更像用户想找的那章，再抬一档
    if (phrase.length > 2 && title.includes(phrase)) score += WEIGHT.title;

    if (score <= 0) continue;

    hits.push({
      ...doc,
      href: doc.href,
      snippet: cutSnippet(doc.text, seed),
      score
    });
  }

  return hits.sort((left, right) => right.score - left.score || left.id.localeCompare(right.id)).slice(0, limit);
}

// 只高亮整串，不按两字拆着标，否则一句话会花得看不清
export function splitByPhrase(text: string, keyword: string): { text: string; hit: boolean }[] {
  const phrase = keyword.trim();
  if (!phrase) return [{ text, hit: false }];

  const parts: { text: string; hit: boolean }[] = [];
  const lower = text.toLowerCase();
  const target = phrase.toLowerCase();

  let from = 0;

  for (;;) {
    const at = lower.indexOf(target, from);
    if (at < 0) break;

    if (at > from) parts.push({ text: text.slice(from, at), hit: false });
    parts.push({ text: text.slice(at, at + phrase.length), hit: true });
    from = at + phrase.length;
  }

  if (from < text.length) parts.push({ text: text.slice(from), hit: false });

  return parts;
}
