function parseMarks(range) {
  const marks = new Set();
  if (!range) return marks;

  for (const part of range.split(",")) {
    const [from, to] = part.trim().split("-").map((n) => Number(n.trim()));
    if (!from) continue;
    for (let n = from; n <= (to || from); n++) marks.add(n);
  }
  return marks;
}
export default function codeBlocks(md) {
  md.renderer.rules.fence = (tokens, idx) => {
    const token = tokens[idx];
    const info = token.info || "";

    const lang = (info.match(/^\s*([\w+#-]*)/) || [])[1] || "";
    const title = (info.match(/title="([^"]*)"/) || [])[1] || "";
    const marks = parseMarks((info.match(/\{([^}]*)\}/) || [])[1] || "");

    const body = token.content.replace(/\n$/, "");
    const lines = body
      .split("\n")
      .map((text, i) => {
        const hot = marks.has(i + 1) ? " is-marked" : "";
        return `<span class="md-code__line${hot}">${md.utils.escapeHtml(text) || " "}</span>`;
      })
      .join("\n");

    const file = title ? `<span class="md-code__file">${md.utils.escapeHtml(title)}</span>` : "";
    const badge = lang ? `<span class="md-code__lang">${md.utils.escapeHtml(lang)}</span>` : "";

    return (
      `<figure class="md-code">\n` +
      `<figcaption class="md-code__bar">${file}${badge}` +
      `<button class="md-code__copy" type="button">复制</button></figcaption>\n` +
      `<pre class="md-code__body"><code class="language-${lang || "text"}">\n${lines}\n</code></pre>\n` +
      `</figure>\n`
    );
  };
}
