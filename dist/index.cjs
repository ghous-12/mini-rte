"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  MiniRTE: () => MiniRTE,
  htmlToMarkdown: () => htmlToMarkdown,
  markdownToHtml: () => markdownToHtml,
  normalizeHtml: () => normalizeHtml
});
module.exports = __toCommonJS(index_exports);

// src/MiniRTE.tsx
var import_react2 = require("react");

// src/icons.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function IconBase(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "svg",
    {
      "aria-hidden": "true",
      fill: "none",
      height: "20",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeWidth: "2",
      viewBox: "0 0 24 24",
      width: "20",
      ...props
    }
  );
}
function BoldIcon(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(IconBase, { ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 5h6a4 4 0 0 1 0 8H7z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 13h7a4 4 0 0 1 0 8H7z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 5v16" })
  ] });
}
function ItalicIcon(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(IconBase, { ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 5h8" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 19h8" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 5 10 19" })
  ] });
}
function UnderlineIcon(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(IconBase, { ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M7 5v6a5 5 0 0 0 10 0V5" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 21h14" })
  ] });
}
function LinkIcon(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(IconBase, { ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L11 4.93" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 11a5 5 0 0 0-7.07 0L4.81 13.1a5 5 0 0 0 7.07 7.07L13 19.07" })
  ] });
}
function BulletListIcon(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(IconBase, { ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 6h11" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 12h11" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 18h11" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 6h.01" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 12h.01" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 18h.01" })
  ] });
}
function NumberedListIcon(props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(IconBase, { ...props, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 6h10" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 12h10" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 18h10" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 6h1v4" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 10h2" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4 14h2l-2 4h2" })
  ] });
}

// src/serializer.ts
var ALLOWED_TAGS = /* @__PURE__ */ new Set([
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
var BLOCK_TAGS = /* @__PURE__ */ new Set(["p", "ul", "ol"]);
var HTML_TAG_REPLACEMENTS = {
  b: "strong",
  i: "em",
  div: "p"
};
function text(value) {
  return { type: "text", value };
}
function element(tag, children = [], attrs) {
  return { type: "element", tag, attrs, children };
}
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeAttribute(value) {
  return escapeHtml(value).replace(/"/g, "&quot;");
}
function decodeHtmlEntities(value) {
  return value.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, body) => {
    const normalized = body.toLowerCase();
    if (normalized === "amp") return "&";
    if (normalized === "lt") return "<";
    if (normalized === "gt") return ">";
    if (normalized === "quot") return '"';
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
function sanitizeHref(href) {
  const decoded = decodeHtmlEntities(href).trim();
  if (!decoded) return "";
  const normalized = decoded.replace(/[\u0000-\u001f\s]+/g, "").toLowerCase();
  if (normalized.startsWith("javascript:") || normalized.startsWith("data:") || normalized.startsWith("vbscript:")) {
    return "";
  }
  return decoded;
}
function normalizeTagName(rawName) {
  const lower = rawName.toLowerCase();
  const replaced = HTML_TAG_REPLACEMENTS[lower] ?? lower;
  return ALLOWED_TAGS.has(replaced) ? replaced : null;
}
function parseAttributes(rawTag) {
  const hrefMatch = rawTag.match(/\s+href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
  const href = sanitizeHref(hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3] ?? "");
  return href ? { href } : { href: "" };
}
function parseOpeningTag(rawTag) {
  const match = rawTag.match(/^<\s*([a-zA-Z][\w:-]*)\b[^>]*>$/);
  if (!match) return null;
  const tag = normalizeTagName(match[1]);
  if (!tag) return null;
  return {
    tag,
    attrs: tag === "a" ? parseAttributes(rawTag) : void 0,
    selfClosing: tag === "br" || /\/\s*>$/.test(rawTag)
  };
}
function parseClosingTag(rawTag) {
  const match = rawTag.match(/^<\s*\/\s*([a-zA-Z][\w:-]*)\s*>$/);
  return match ? normalizeTagName(match[1]) : null;
}
function parseHtmlToNodes(html) {
  const cleaned = html.replace(
    /<\s*(script|style|iframe|object|embed|template)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ""
  );
  const root = element("p");
  const stack = [root];
  const tagPattern = /<[^>]*>/g;
  let cursor = 0;
  function appendText(raw) {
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
function renderHtml(nodes) {
  return nodes.map((node) => {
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
  }).join("");
}
function findUnescaped(value, search, from) {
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
function findLinkClose(value, from) {
  const closeBracket = findUnescaped(value, "]", from);
  if (closeBracket === -1 || value[closeBracket + 1] !== "(") return null;
  const closeParen = findUnescaped(value, ")", closeBracket + 2);
  if (closeParen === -1) return null;
  return { closeBracket, closeParen };
}
function findUnderlineClose(value, from) {
  const match = value.slice(from).search(/<\/u\s*>/i);
  return match === -1 ? -1 : from + match;
}
function parseInline(markdown) {
  const nodes = [];
  let cursor = 0;
  function pushText(value) {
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
function markdownToNodes(markdown) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const nodes = [];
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
        const itemMatch = ordered ? lines[cursor].match(/^\s*\d+[.)]\s+(.+)$/) : lines[cursor].match(/^\s*[-*]\s+(.+)$/);
        if (!itemMatch) break;
        list.children.push(element("li", parseInline(itemMatch[1])));
        cursor += 1;
      }
      nodes.push(list);
      continue;
    }
    const paragraphLines = [];
    while (cursor < lines.length && lines[cursor].trim() && !/^\s*[-*]\s+/.test(lines[cursor]) && !/^\s*\d+[.)]\s+/.test(lines[cursor])) {
      paragraphLines.push(lines[cursor]);
      cursor += 1;
    }
    nodes.push(element("p", parseInline(paragraphLines.join("\n"))));
  }
  return nodes;
}
function escapeMarkdownText(value) {
  return value.replace(/([\\*_()[\]])/g, "\\$1");
}
function inlineToMarkdown(nodes) {
  return nodes.map((node) => {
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
  }).join("");
}
function nodesToMarkdown(nodes) {
  const blocks = [];
  let pendingInline = [];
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
      const items = node.children.filter((child) => child.type === "element" && child.tag === "li").map((child, index) => `${node.tag === "ol" ? `${index + 1}.` : "-"} ${inlineToMarkdown(child.children).trim()}`);
      if (items.length) blocks.push(items.join("\n"));
    }
  }
  flushInline();
  return blocks.join("\n\n");
}
function markdownToHtml(markdown) {
  return renderHtml(markdownToNodes(markdown));
}
function htmlToMarkdown(html) {
  return nodesToMarkdown(parseHtmlToNodes(html));
}
function normalizeHtml(html) {
  return renderHtml(parseHtmlToNodes(html));
}

// src/useEditor.ts
var import_react = require("react");
var EMPTY_ACTIVE_STATE = {
  bold: false,
  italic: false,
  underline: false,
  link: false,
  orderedList: false,
  unorderedList: false
};
function isElement(node) {
  return node?.nodeType === Node.ELEMENT_NODE;
}
function nodeIsInside(parent, node) {
  return Boolean(node && (node === parent || parent.contains(node)));
}
function getNodeElement(node) {
  if (!node) return null;
  return isElement(node) ? node : node.parentElement;
}
function tagName(node) {
  return node.tagName.toLowerCase();
}
function closestElement(node, editor, tagNames) {
  let current = getNodeElement(node);
  while (current && current !== editor) {
    if (tagNames.includes(tagName(current))) {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}
function unwrapElement(element2) {
  const parent = element2.parentNode;
  if (!parent) return;
  while (element2.firstChild) {
    parent.insertBefore(element2.firstChild, element2);
  }
  parent.removeChild(element2);
}
function selectNodeContents(node) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(node);
  selection.removeAllRanges();
  selection.addRange(range);
}
function setCaretInside(node) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.selectNodeContents(node);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}
function setCaretAfter(node) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.setStartAfter(node);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}
function getActiveRange(editor, savedRange) {
  const selection = window.getSelection();
  if (selection?.rangeCount) {
    const range = selection.getRangeAt(0);
    if (nodeIsInside(editor, range.commonAncestorContainer)) {
      return range;
    }
  }
  if (savedRange && nodeIsInside(editor, savedRange.commonAncestorContainer)) {
    return savedRange;
  }
  return null;
}
function createEmptyParagraph() {
  const paragraph = document.createElement("p");
  paragraph.appendChild(document.createElement("br"));
  return paragraph;
}
function splitSelectionText(range) {
  const selected = range.toString();
  const lines = selected.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return lines.length ? lines : [selected.trim()].filter(Boolean);
}
function replaceTag(elementToReplace, nextTag) {
  const replacement = document.createElement(nextTag);
  while (elementToReplace.firstChild) {
    replacement.appendChild(elementToReplace.firstChild);
  }
  elementToReplace.replaceWith(replacement);
  return replacement;
}
function unwrapList(list) {
  const parent = list.parentNode;
  if (!parent) return;
  const paragraphs = [];
  for (const child of Array.from(list.children)) {
    if (tagName(child) !== "li") continue;
    const paragraph = document.createElement("p");
    while (child.firstChild) {
      paragraph.appendChild(child.firstChild);
    }
    if (!paragraph.childNodes.length) paragraph.appendChild(document.createElement("br"));
    paragraphs.push(paragraph);
  }
  for (const paragraph of paragraphs) {
    parent.insertBefore(paragraph, list);
  }
  parent.removeChild(list);
  if (paragraphs[0]) setCaretInside(paragraphs[0]);
}
function insertBreakAtSelection(range) {
  const br = document.createElement("br");
  range.deleteContents();
  range.insertNode(br);
  setCaretAfter(br);
}
function useEditor(onContentChange) {
  const editorRef = (0, import_react.useRef)(null);
  const savedRangeRef = (0, import_react.useRef)(null);
  const [active, setActive] = (0, import_react.useState)(EMPTY_ACTIVE_STATE);
  const notifyChange = (0, import_react.useCallback)(() => {
    onContentChange?.();
  }, [onContentChange]);
  const saveSelection = (0, import_react.useCallback)(() => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection?.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (nodeIsInside(editor, range.commonAncestorContainer)) {
      if (range.collapsed && savedRangeRef.current && !savedRangeRef.current.collapsed && (document.activeElement !== editor || range.commonAncestorContainer === editor)) {
        return;
      }
      savedRangeRef.current = range.cloneRange();
    }
  }, []);
  const restoreSelection = (0, import_react.useCallback)(() => {
    const editor = editorRef.current;
    const savedRange = savedRangeRef.current;
    const selection = window.getSelection();
    if (!editor || !savedRange || !selection || !nodeIsInside(editor, savedRange.commonAncestorContainer)) {
      return false;
    }
    selection.removeAllRanges();
    selection.addRange(savedRange);
    return true;
  }, []);
  const hasSelection = (0, import_react.useCallback)(() => {
    const editor = editorRef.current;
    if (!editor) return false;
    const range = getActiveRange(editor, savedRangeRef.current);
    return Boolean(range && !range.collapsed && range.toString().trim());
  }, []);
  const refreshActiveState = (0, import_react.useCallback)(() => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection?.rangeCount || !nodeIsInside(editor, selection.anchorNode)) {
      setActive(EMPTY_ACTIVE_STATE);
      return;
    }
    const anchor = selection.anchorNode;
    setActive({
      bold: Boolean(closestElement(anchor, editor, ["strong", "b"])),
      italic: Boolean(closestElement(anchor, editor, ["em", "i"])),
      underline: Boolean(closestElement(anchor, editor, ["u"])),
      link: Boolean(closestElement(anchor, editor, ["a"])),
      orderedList: Boolean(closestElement(anchor, editor, ["ol"])),
      unorderedList: Boolean(closestElement(anchor, editor, ["ul"]))
    });
  }, []);
  const runCommand = (0, import_react.useCallback)(
    (callback) => {
      const editor = editorRef.current;
      if (!editor) return;
      restoreSelection();
      const range = getActiveRange(editor, savedRangeRef.current);
      if (!range) return;
      callback(editor, range);
      saveSelection();
      refreshActiveState();
      notifyChange();
    },
    [notifyChange, refreshActiveState, restoreSelection, saveSelection]
  );
  const toggleInline = (0, import_react.useCallback)(
    (tag) => {
      runCommand((editor, range) => {
        const existing = closestElement(range.commonAncestorContainer, editor, [tag]);
        if (existing) {
          unwrapElement(existing);
          return;
        }
        if (range.collapsed || !range.toString()) return;
        const wrapper = document.createElement(tag);
        wrapper.appendChild(range.extractContents());
        range.insertNode(wrapper);
        selectNodeContents(wrapper);
      });
    },
    [runCommand]
  );
  const applyLink = (0, import_react.useCallback)(
    (url) => {
      runCommand((editor, range) => {
        if (range.collapsed || !range.toString().trim()) return;
        const existing = closestElement(range.commonAncestorContainer, editor, ["a"]);
        if (existing) {
          existing.setAttribute("href", url);
          selectNodeContents(existing);
          return;
        }
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.appendChild(range.extractContents());
        range.insertNode(link);
        selectNodeContents(link);
      });
    },
    [runCommand]
  );
  const toggleList = (0, import_react.useCallback)(
    (listTag) => {
      runCommand((editor, range) => {
        const currentList = closestElement(range.commonAncestorContainer, editor, ["ul", "ol"]);
        if (currentList) {
          if (tagName(currentList) === listTag) {
            unwrapList(currentList);
          } else {
            const replacement = replaceTag(currentList, listTag);
            setCaretInside(replacement);
          }
          return;
        }
        const list = document.createElement(listTag);
        const lines = splitSelectionText(range);
        if (lines.length) {
          for (const line of lines) {
            const item2 = document.createElement("li");
            item2.textContent = line;
            list.appendChild(item2);
          }
          const block2 = closestElement(range.commonAncestorContainer, editor, ["p", "div"]);
          if (block2 && block2.textContent?.trim() === range.toString().trim()) {
            block2.replaceWith(list);
          } else {
            range.deleteContents();
            range.insertNode(list);
          }
          setCaretInside(list.lastChild ?? list);
          return;
        }
        const block = closestElement(range.commonAncestorContainer, editor, ["p", "div"]);
        const item = document.createElement("li");
        if (block) {
          while (block.firstChild) {
            item.appendChild(block.firstChild);
          }
          if (!item.childNodes.length) item.appendChild(document.createElement("br"));
          list.appendChild(item);
          block.replaceWith(list);
        } else {
          item.appendChild(document.createElement("br"));
          list.appendChild(item);
          range.insertNode(list);
        }
        setCaretInside(item);
      });
    },
    [runCommand]
  );
  const handleKeyDown = (0, import_react.useCallback)(
    (event) => {
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && !event.altKey) {
        if (key === "b") {
          event.preventDefault();
          toggleInline("strong");
          return;
        }
        if (key === "i") {
          event.preventDefault();
          toggleInline("em");
          return;
        }
        if (key === "u") {
          event.preventDefault();
          toggleInline("u");
          return;
        }
      }
      if (event.key !== "Enter") return;
      const editor = editorRef.current;
      const selection = window.getSelection();
      if (!editor || !selection?.rangeCount || !nodeIsInside(editor, selection.anchorNode)) return;
      const range = selection.getRangeAt(0);
      if (event.shiftKey) {
        event.preventDefault();
        insertBreakAtSelection(range);
        saveSelection();
        notifyChange();
        return;
      }
      const listItem = closestElement(selection.anchorNode, editor, ["li"]);
      if (!listItem) return;
      event.preventDefault();
      if (!listItem.textContent?.trim()) {
        const list = closestElement(listItem, editor, ["ul", "ol"]);
        const paragraph = createEmptyParagraph();
        listItem.remove();
        if (list) {
          list.after(paragraph);
          if (!list.querySelector("li")) list.remove();
        } else {
          editor.appendChild(paragraph);
        }
        setCaretInside(paragraph);
      } else {
        const item = document.createElement("li");
        item.appendChild(document.createElement("br"));
        listItem.after(item);
        setCaretInside(item);
      }
      saveSelection();
      refreshActiveState();
      notifyChange();
    },
    [notifyChange, refreshActiveState, saveSelection, toggleInline]
  );
  (0, import_react.useEffect)(() => {
    const handleSelectionChange = () => {
      const editor = editorRef.current;
      const selection = window.getSelection();
      if (editor && selection?.rangeCount && nodeIsInside(editor, selection.anchorNode)) {
        saveSelection();
        refreshActiveState();
      }
    };
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => document.removeEventListener("selectionchange", handleSelectionChange);
  }, [refreshActiveState, saveSelection]);
  return {
    editorRef,
    active,
    refreshActiveState,
    saveSelection,
    restoreSelection,
    hasSelection,
    toggleBold: () => toggleInline("strong"),
    toggleItalic: () => toggleInline("em"),
    toggleUnderline: () => toggleInline("u"),
    applyLink,
    toggleOrderedList: () => toggleList("ol"),
    toggleUnorderedList: () => toggleList("ul"),
    handleKeyDown
  };
}

// src/MiniRTE.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var EMPTY_HTML = "<p><br></p>";
function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}
function valueToHtml(value, format) {
  const html = format === "markdown" ? markdownToHtml(value) : normalizeHtml(value);
  return html || EMPTY_HTML;
}
function isEditorEmpty(element2) {
  if (!element2) return true;
  const text2 = element2.textContent?.replace(/\u200b/g, "").trim() ?? "";
  const hasListItem = Boolean(element2.querySelector("li"));
  return !text2 && !hasListItem;
}
function ToolbarButton({ label, active = false, children, onMouseDown }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "button",
    {
      "aria-label": label,
      "aria-pressed": active,
      className: cx(
        "inline-flex h-9 w-9 items-center justify-center rounded-md border text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950",
        active ? "border-sky-300 bg-sky-100 text-sky-800 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-100" : "border-transparent text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
      ),
      onMouseDown: (event) => {
        event.preventDefault();
        onMouseDown();
      },
      title: label,
      type: "button",
      children
    }
  );
}
function MiniRTE({
  value,
  onChange,
  format = "markdown",
  placeholder = "Write something...",
  className,
  toolbarClassName,
  editorClassName,
  autoFocus = false
}) {
  const [linkOpen, setLinkOpen] = (0, import_react2.useState)(false);
  const [linkUrl, setLinkUrl] = (0, import_react2.useState)("");
  const [hint, setHint] = (0, import_react2.useState)("");
  const [empty, setEmpty] = (0, import_react2.useState)(true);
  const lastOutputRef = (0, import_react2.useRef)(value);
  const previousFormatRef = (0, import_react2.useRef)(format);
  const previousValueRef = (0, import_react2.useRef)(value);
  const initializedRef = (0, import_react2.useRef)(false);
  const initialHtmlRef = (0, import_react2.useRef)(null);
  const onContentChangeRef = (0, import_react2.useRef)(() => {
  });
  if (initialHtmlRef.current === null) {
    initialHtmlRef.current = valueToHtml(value, format);
  }
  const editor = useEditor(() => onContentChangeRef.current());
  const emitChange = (0, import_react2.useCallback)(() => {
    const node = editor.editorRef.current;
    if (!node) return;
    const normalized = normalizeHtml(node.innerHTML);
    const nextValue = format === "html" ? normalized : htmlToMarkdown(normalized);
    setEmpty(isEditorEmpty(node));
    if (nextValue !== lastOutputRef.current) {
      lastOutputRef.current = nextValue;
      onChange(nextValue);
    }
  }, [editor.editorRef, format, onChange]);
  (0, import_react2.useEffect)(() => {
    onContentChangeRef.current = emitChange;
  }, [emitChange]);
  (0, import_react2.useLayoutEffect)(() => {
    const node = editor.editorRef.current;
    if (!node || initializedRef.current) return;
    node.innerHTML = initialHtmlRef.current ?? EMPTY_HTML;
    initializedRef.current = true;
    setEmpty(isEditorEmpty(node));
  }, [editor.editorRef]);
  (0, import_react2.useEffect)(() => {
    const nextHtml = valueToHtml(value, format);
    const node = editor.editorRef.current;
    if (!node) return;
    const propChanged = value !== previousValueRef.current || format !== previousFormatRef.current;
    previousValueRef.current = value;
    previousFormatRef.current = format;
    if (!propChanged) {
      setEmpty(isEditorEmpty(node));
      return;
    }
    lastOutputRef.current = value;
    const currentHtml = normalizeHtml(node.innerHTML);
    const currentValue = format === "html" ? currentHtml : htmlToMarkdown(currentHtml);
    if (currentValue !== value && currentHtml !== normalizeHtml(nextHtml)) {
      editor.saveSelection();
      node.innerHTML = nextHtml;
      editor.restoreSelection();
    }
    setEmpty(isEditorEmpty(node));
  }, [editor.editorRef, editor.restoreSelection, editor.saveSelection, format, value]);
  (0, import_react2.useEffect)(() => {
    if (autoFocus) {
      editor.editorRef.current?.focus();
    }
  }, [autoFocus, editor.editorRef]);
  const openLinkPopover = (0, import_react2.useCallback)(() => {
    editor.saveSelection();
    if (!editor.hasSelection()) {
      setHint("Select text first");
      setLinkOpen(false);
      return;
    }
    setHint("");
    setLinkUrl("");
    setLinkOpen(true);
  }, [editor]);
  const applyLink = (0, import_react2.useCallback)(() => {
    const trimmed = linkUrl.trim();
    if (!trimmed) return;
    editor.restoreSelection();
    editor.applyLink(trimmed);
    setLinkOpen(false);
    setLinkUrl("");
    setHint("");
  }, [editor, linkUrl]);
  const runToolbarAction = (0, import_react2.useCallback)(
    (action) => {
      editor.saveSelection();
      setHint("");
      setLinkOpen(false);
      action();
    },
    [editor]
  );
  const captureSelectionActivity = (0, import_react2.useCallback)(() => {
    editor.saveSelection();
    editor.refreshActiveState();
  }, [editor]);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      className: cx(
        "rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50",
        className
      ),
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "div",
          {
            className: cx(
              "flex flex-wrap items-center gap-1 border-b border-zinc-200 p-2 dark:border-zinc-800",
              toolbarClassName
            ),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                ToolbarButton,
                {
                  active: editor.active.bold,
                  label: "Bold",
                  onMouseDown: () => runToolbarAction(editor.toggleBold),
                  children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BoldIcon, {})
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                ToolbarButton,
                {
                  active: editor.active.italic,
                  label: "Italic",
                  onMouseDown: () => runToolbarAction(editor.toggleItalic),
                  children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ItalicIcon, {})
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                ToolbarButton,
                {
                  active: editor.active.underline,
                  label: "Underline",
                  onMouseDown: () => runToolbarAction(editor.toggleUnderline),
                  children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(UnderlineIcon, {})
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ToolbarButton, { active: editor.active.link, label: "Link", onMouseDown: openLinkPopover, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(LinkIcon, {}) }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "mx-1 h-6 w-px bg-zinc-200 dark:bg-zinc-800" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                ToolbarButton,
                {
                  active: editor.active.unorderedList,
                  label: "Bullet list",
                  onMouseDown: () => runToolbarAction(editor.toggleUnorderedList),
                  children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(BulletListIcon, {})
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                ToolbarButton,
                {
                  active: editor.active.orderedList,
                  label: "Numbered list",
                  onMouseDown: () => runToolbarAction(editor.toggleOrderedList),
                  children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(NumberedListIcon, {})
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "relative", children: [
          empty ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "pointer-events-none absolute left-4 top-3 text-sm text-zinc-400 dark:text-zinc-500", children: placeholder }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "div",
            {
              ref: editor.editorRef,
              "aria-label": "Rich text editor",
              "aria-multiline": "true",
              className: cx(
                "min-h-40 w-full px-4 py-3 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 dark:focus-visible:ring-sky-400 [&_a]:text-sky-700 [&_a]:underline dark:[&_a]:text-sky-300 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6",
                editorClassName
              ),
              contentEditable: true,
              onBlur: () => {
                editor.saveSelection();
              },
              onFocus: () => {
                setHint("");
                editor.refreshActiveState();
              },
              onInput: emitChange,
              onKeyDown: editor.handleKeyDown,
              onKeyUp: captureSelectionActivity,
              onMouseUp: captureSelectionActivity,
              role: "textbox",
              suppressContentEditableWarning: true,
              tabIndex: 0
            }
          )
        ] }),
        linkOpen ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "flex flex-wrap items-center gap-2 border-t border-zinc-200 p-2 dark:border-zinc-800", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "input",
            {
              "aria-label": "Link URL",
              autoFocus: true,
              className: "h-9 min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50",
              onChange: (event) => setLinkUrl(event.target.value),
              onKeyDown: (event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyLink();
                }
                if (event.key === "Escape") {
                  setLinkOpen(false);
                  setLinkUrl("");
                }
              },
              placeholder: "https://example.com",
              value: linkUrl
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: "h-9 rounded-md bg-sky-600 px-3 text-sm font-medium text-white hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
              onMouseDown: (event) => {
                event.preventDefault();
                applyLink();
              },
              type: "button",
              children: "Apply"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              className: "h-9 rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800",
              onMouseDown: (event) => {
                event.preventDefault();
                setLinkOpen(false);
                setLinkUrl("");
              },
              type: "button",
              children: "Cancel"
            }
          )
        ] }) : null,
        hint ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "border-t border-zinc-200 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400", children: hint }) : null
      ]
    }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  MiniRTE,
  htmlToMarkdown,
  markdownToHtml,
  normalizeHtml
});
//# sourceMappingURL=index.cjs.map