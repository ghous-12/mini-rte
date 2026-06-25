export type MiniRTEFormat = "markdown" | "html";

type AllowedTag = "strong" | "em" | "u" | "a" | "ul" | "ol" | "li" | "br" | "p";

type TextNode = {
  type: "text";
  value: string;
};

type ElementNode = {
  type: "element";
  tag: AllowedTag;
  attrs?: {
    href?: string;
  };
  children: MiniNode[];
};

type MiniNode = TextNode | ElementNode;

const ALLOWED_TAGS = new Set<AllowedTag>([
  "strong",
  "em",
  "u",
  "a",
  "ul",
  "ol",
  "li",
  "br",
  "p"
]);

const BLOCK_TAGS = new Set<AllowedTag>(["p", "ul", "ol"]);

const HTML_TAG_REPLACEMENTS: Record<string, AllowedTag> = {
  b: "strong",
  i: "em",
  div: "p"
};

function text(value: string): TextNode {
  return { type: "text", value };
}

function element(tag: AllowedTag, children: MiniNode[] = [], attrs?: ElementNode["attrs"]): ElementNode {
  return { type: "element", tag, attrs, children };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value).replace(/"/g, "&quot;");
}

function decodeHtmlEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, body: string) => {
    const normalized = body.toLowerCase();

    if (normalized === "amp") return "&";
    if (normalized === "lt") return "<";
    if (normalized === "gt") return ">";
    if (normalized === "quot") return "\"";
    if (normalized === "apos") return "'";
    if (normalized === "nbsp") return " ";

    if (normalized.startsWith("#x")) {
      const codePoint = Number.parseInt(normalized.slice(2), 16);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : entity;
    }

    if (normalized.startsWith("#")) {
      const codePoint = Number.parseInt(normalized.slice(1), 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : entity;
    }

    return entity;
  });
}

function sanitizeHref(href: string): string {
  const decoded = decodeHtmlEntities(href).trim();

  if (!decoded) return "";

  const normalized = decoded.replace(/[\u0000-\u001f\s]+/g, "").toLowerCase();
  if (
    normalized.startsWith("javascript:") ||
    normalized.startsWith("data:") ||
    normalized.startsWith("vbscript:")
  ) {
    return "";
  }

  return decoded;
}

function normalizeTagName(rawName: string): AllowedTag | null {
  const lower = rawName.toLowerCase();
  const replaced = HTML_TAG_REPLACEMENTS[lower] ?? lower;

  return ALLOWED_TAGS.has(replaced as AllowedTag) ? (replaced as AllowedTag) : null;
}

function parseAttributes(rawTag: string): ElementNode["attrs"] {
  const hrefMatch = rawTag.match(/\s+href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
  const href = sanitizeHref(hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "");

  return href ? { href } : { href: "" };
}

function parseOpeningTag(rawTag: string): { tag: AllowedTag; attrs?: ElementNode["attrs"]; selfClosing: boolean } | null {
  const match = rawTag.match(/^<\s*([a-zA-Z][\w:-]*)\b[^>]*>$/);
  if (!match) return null;

  const tag = normalizeTagName(match[1]);
  if (!tag) return null;

  return {
    tag,
    attrs: tag === "a" ? parseAttributes(rawTag) : undefined,
    selfClosing: tag === "br" || /\/\s*>$/.test(rawTag)
  };
}

function parseClosingTag(rawTag: string): AllowedTag | null {
  const match = rawTag.match(/^<\s*\/\s*([a-zA-Z][\w:-]*)\s*>$/);
  return match ? normalizeTagName(match[1]) : null;
}

function parseHtmlToNodes(html: string): MiniNode[] {
  const cleaned = html.replace(
    /<\s*(script|style|iframe|object|embed|template)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ""
  );
  const root = element("p");
  const stack: ElementNode[] = [root];
  const tagPattern = /<[^>]*>/g;
  let cursor = 0;

  function appendText(raw: string) {
    if (!raw) return;
    stack[stack.length - 1].children.push(text(decodeHtmlEntities(raw)));
  }

  for (const match of cleaned.matchAll(tagPattern)) {
    appendText(cleaned.slice(cursor, match.index));

    const rawTag = match[0];
    if (/^<!--/.test(rawTag) || /^<!/.test(rawTag)) {
      cursor = match.index + rawTag.length;
      continue;
    }

    const closingTag = parseClosingTag(rawTag);
    if (closingTag) {
      let closeIndex = -1;
      for (let stackIndex = stack.length - 1; stackIndex > 0; stackIndex -= 1) {
        if (stack[stackIndex].tag === closingTag) {
          closeIndex = stackIndex;
          break;
        }
      }
      if (closeIndex > 0) {
        stack.length = closeIndex;
      }
      cursor = match.index + rawTag.length;
      continue;
    }

    const openingTag = parseOpeningTag(rawTag);
    if (openingTag) {
      const node = element(openingTag.tag, [], openingTag.attrs);
      stack[stack.length - 1].children.push(node);

      if (!openingTag.selfClosing) {
        stack.push(node);
      }
    }

    cursor = match.index + rawTag.length;
  }

  appendText(cleaned.slice(cursor));

  return root.children;
}

function renderHtml(nodes: MiniNode[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text") {
        return escapeHtml(node.value);
      }

      if (node.tag === "br") {
        return "<br>";
      }

      const children = renderHtml(node.children);
      if (node.tag === "a") {
        return `<a href="${escapeAttribute(sanitizeHref(node.attrs?.href ?? ""))}">${children}</a>`;
      }

      return `<${node.tag}>${children}</${node.tag}>`;
    })
    .join("");
}

function findUnescaped(value: string, search: string, from: number): number {
  let index = from;

  while (index < value.length) {
    const found = value.indexOf(search, index);
    if (found === -1) return -1;

    let slashCount = 0;
    for (let cursor = found - 1; cursor >= 0 && value[cursor] === "\\"; cursor -= 1) {
      slashCount += 1;
    }

    if (slashCount % 2 === 0) return found;
    index = found + search.length;
  }

  return -1;
}

function findLinkClose(value: string, from: number): { closeBracket: number; closeParen: number } | null {
  const closeBracket = findUnescaped(value, "]", from);
  if (closeBracket === -1 || value[closeBracket + 1] !== "(") return null;

  const closeParen = findUnescaped(value, ")", closeBracket + 2);
  if (closeParen === -1) return null;

  return { closeBracket, closeParen };
}

function findUnderlineClose(value: string, from: number): number {
  const match = value.slice(from).search(/<\/u\s*>/i);
  return match === -1 ? -1 : from + match;
}

function parseInline(markdown: string): MiniNode[] {
  const nodes: MiniNode[] = [];
  let cursor = 0;

  function pushText(value: string) {
    if (!value) return;
    const previous = nodes[nodes.length - 1];
    if (previous?.type === "text") {
      previous.value += value;
    } else {
      nodes.push(text(value));
    }
  }

  while (cursor < markdown.length) {
    if (markdown[cursor] === "\\" && cursor + 1 < markdown.length) {
      pushText(markdown[cursor + 1]);
      cursor += 2;
      continue;
    }

    if (markdown.startsWith("**", cursor)) {
      const close = findUnescaped(markdown, "**", cursor + 2);
      if (close !== -1) {
        nodes.push(element("strong", parseInline(markdown.slice(cursor + 2, close))));
        cursor = close + 2;
        continue;
      }
    }

    if (markdown[cursor] === "_") {
      const close = findUnescaped(markdown, "_", cursor + 1);
      if (close !== -1) {
        nodes.push(element("em", parseInline(markdown.slice(cursor + 1, close))));
        cursor = close + 1;
        continue;
      }
    }

    if (/^<u\s*>/i.test(markdown.slice(cursor))) {
      const opening = markdown.slice(cursor).match(/^<u\s*>/i);
      const openLength = opening?.[0].length ?? 3;
      const close = findUnderlineClose(markdown, cursor + openLength);
      if (close !== -1) {
        const closing = markdown.slice(close).match(/^<\/u\s*>/i);
        nodes.push(element("u", parseInline(markdown.slice(cursor + openLength, close))));
        cursor = close + (closing?.[0].length ?? 4);
        continue;
      }
    }

    if (markdown[cursor] === "[") {
      const close = findLinkClose(markdown, cursor + 1);
      if (close) {
        const label = markdown.slice(cursor + 1, close.closeBracket);
        const href = markdown.slice(close.closeBracket + 2, close.closeParen);
        nodes.push(element("a", parseInline(label), { href: sanitizeHref(href) }));
        cursor = close.closeParen + 1;
        continue;
      }
    }

    if (markdown[cursor] === "\n") {
      nodes.push(element("br"));
      cursor += 1;
      continue;
    }

    pushText(markdown[cursor]);
    cursor += 1;
  }

  return nodes;
}

function markdownToNodes(markdown: string): MiniNode[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const nodes: MiniNode[] = [];
  let cursor = 0;

  while (cursor < lines.length) {
    const line = lines[cursor];

    if (!line.trim()) {
      cursor += 1;
      continue;
    }

    const unorderedMatch = line.match(/^\s*[-*]\s+(.+)$/);
    const orderedMatch = line.match(/^\s*\d+[.)]\s+(.+)$/);

    if (unorderedMatch || orderedMatch) {
      const ordered = Boolean(orderedMatch);
      const list = element(ordered ? "ol" : "ul");

      while (cursor < lines.length) {
        const itemMatch = ordered
          ? lines[cursor].match(/^\s*\d+[.)]\s+(.+)$/)
          : lines[cursor].match(/^\s*[-*]\s+(.+)$/);

        if (!itemMatch) break;
        list.children.push(element("li", parseInline(itemMatch[1])));
        cursor += 1;
      }

      nodes.push(list);
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      cursor < lines.length &&
      lines[cursor].trim() &&
      !/^\s*[-*]\s+/.test(lines[cursor]) &&
      !/^\s*\d+[.)]\s+/.test(lines[cursor])
    ) {
      paragraphLines.push(lines[cursor]);
      cursor += 1;
    }

    nodes.push(element("p", parseInline(paragraphLines.join("\n"))));
  }

  return nodes;
}

function escapeMarkdownText(value: string): string {
  return value.replace(/([\\*_()[\]])/g, "\\$1");
}

function inlineToMarkdown(nodes: MiniNode[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text") {
        return escapeMarkdownText(node.value);
      }

      if (node.tag === "br") {
        return "\n";
      }

      if (node.tag === "strong") {
        return `**${inlineToMarkdown(node.children)}**`;
      }

      if (node.tag === "em") {
        return `_${inlineToMarkdown(node.children)}_`;
      }

      if (node.tag === "u") {
        return `<u>${inlineToMarkdown(node.children)}</u>`;
      }

      if (node.tag === "a") {
        const href = sanitizeHref(node.attrs?.href ?? "").replace(/\)/g, "%29");
        return `[${inlineToMarkdown(node.children)}](${href})`;
      }

      if (node.tag === "li") {
        return inlineToMarkdown(node.children);
      }

      return nodesToMarkdown(node.children);
    })
    .join("");
}

function nodesToMarkdown(nodes: MiniNode[]): string {
  const blocks: string[] = [];
  let pendingInline: MiniNode[] = [];

  function flushInline() {
    const content = inlineToMarkdown(pendingInline).trim();
    if (content) blocks.push(content);
    pendingInline = [];
  }

  for (const node of nodes) {
    if (node.type === "text" || !BLOCK_TAGS.has(node.tag)) {
      pendingInline.push(node);
      continue;
    }

    flushInline();

    if (node.tag === "p") {
      const content = inlineToMarkdown(node.children).trim();
      if (content) blocks.push(content);
      continue;
    }

    if (node.tag === "ul" || node.tag === "ol") {
      const items = node.children
        .filter((child): child is ElementNode => child.type === "element" && child.tag === "li")
        .map((child, index) => `${node.tag === "ol" ? `${index + 1}.` : "-"} ${inlineToMarkdown(child.children).trim()}`);

      if (items.length) blocks.push(items.join("\n"));
    }
  }

  flushInline();

  return blocks.join("\n\n");
}

export function markdownToHtml(markdown: string): string {
  return renderHtml(markdownToNodes(markdown));
}

export function htmlToMarkdown(html: string): string {
  return nodesToMarkdown(parseHtmlToNodes(html));
}

export function normalizeHtml(html: string): string {
  return renderHtml(parseHtmlToNodes(html));
}
