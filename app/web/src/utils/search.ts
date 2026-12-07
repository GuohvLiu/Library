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

const WEIGHT = { title: 60, book: 8, summary: 14, text: 2 };
const SNIPPET_LENGTH = 58;

function cutSnippet(text: string, seed: number): string {
  if (seed < 0) return text.slice(0, SNIPPET_LENGTH) + (text.length > SNIPPET_LENGTH ? "…" : "");

  const start = Math.max(0, seed - 18);
  const piece = text.slice(start, start + SNIPPET_LENGTH);

  return `${start > 0 ? "…" : ""}${piece}${start + SNIPPET_LENGTH < text.length ? "…" : ""}`;
}

export function searchDocs(sources: SearchSource[], keyword: string, limit = 8): SearchHit[] {
  const grams = tokenize(keyword);
  if (!grams.length) return [];

  const phrase = keyword.trim().toLowerCase();
  const hits: SearchHit[] = [];

  for (const doc of sources) {
    const title = doc.title.toLowerCase();
    const summary = doc.summary.toLowerCase();
    const book = doc.book.toLowerCase();
    const text = doc.text.toLowerCase();

    let score = 0;
    let seed = -1;

    for (const gram of grams) {
      if (title.includes(gram)) score += WEIGHT.title;
      if (book.includes(gram)) score += WEIGHT.book;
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
      href: `/${doc.id}`,
      snippet: cutSnippet(doc.text, seed),
      score
    });
  }

  return hits
    .sort((left, right) => right.score - left.score || left.id.localeCompare(right.id))
    .slice(0, limit);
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