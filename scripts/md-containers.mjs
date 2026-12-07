export const CONTAINERS = [
  { type: "lead", title: "导语", summary: "章首一句话点题", attrs: [] },
  { type: "compare", title: "对照", summary: "左右两列，用单独一行的 --- 分列", attrs: [] },
  { type: "demo", title: "演示", summary: "线上可点的示例，按 id 挂载组件", attrs: ["id", "caption"] },
  { type: "quota", title: "配额", summary: "把一次操作换算成每日上限", attrs: [] },
  { type: "pit", title: "坑位", summary: "会报什么错，怎么绕", attrs: [] }
];

const TYPES = new Map(CONTAINERS.map((item) => [item.type, item]));

const HEAD = /^:::\s*([a-z]+)\s*(.*)$/;

function readAttrs(info) {
  const attrs = {};
  const pattern = /([\w-]+)\s*=\s*"([^"]*)"/g;
  let hit = pattern.exec(info);
  while (hit) {
    attrs[hit[1]] = hit[2];
    hit = pattern.exec(info);
  }
  return attrs;
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export default function containers(md) {
  md.block.ruler.before("fence", "md_container", (state, startLine, endLine, silent) => {
    const head = HEAD.exec(
      state.src.slice(state.bMarks[startLine] + state.tShift[startLine], state.eMarks[startLine])
    );
    if (!head || !TYPES.has(head[1])) return false;
    if (silent) return true;

    const type = head[1];
    const body = [];
    let line = startLine + 1;
    let closed = false;

    for (; line < endLine; line++) {
      const text = state.src.slice(state.bMarks[line], state.eMarks[line]);
      if (text.trim() === ":::") {
        closed = true;
        break;
      }
      body.push(text);
    }

    if (!closed) return false;

    const token = state.push(`md_${type}`, "", 0);
    token.block = true;
    token.info = head[2] || "";
    token.content = body.join("\n");
    token.map = [startLine, line + 1];

    state.line = line + 1;
    return true;
  });
  const wrap = (type, inner) => `<div class="md-${type}">\n${inner}</div>\n`;

  md.renderer.rules.md_lead = (tokens, idx) => wrap("lead", md.render(tokens[idx].content));
  md.renderer.rules.md_quota = (tokens, idx) => wrap("quota", md.render(tokens[idx].content));
  md.renderer.rules.md_pit = (tokens, idx) => wrap("pit", md.render(tokens[idx].content));

  md.renderer.rules.md_compare = (tokens, idx) => {
    const [left = "", right = ""] = tokens[idx].content.split(/^-{3,}\s*$/m);
    return (
      `<div class="md-compare">\n` +
      `<div class="md-compare__col">\n${md.render(left.trim())}</div>\n` +
      `<div class="md-compare__col">\n${md.render(right.trim())}</div>\n` +
      `</div>\n`
    );
  };

  md.renderer.rules.md_demo = (tokens, idx) => {
    const attrs = readAttrs(tokens[idx].info);
    const id = attrs.id ? ` data-demo-id="${escapeAttr(attrs.id)}"` : "";
    const caption = attrs.caption ? ` data-caption="${escapeAttr(attrs.caption)}"` : "";
    return `<div class="md-demo"${id}${caption}></div>\n`;
  };
}


