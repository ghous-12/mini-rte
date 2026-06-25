import { useCallback, useEffect, useRef, useState } from "react";
import type React from "react";

export type ActiveState = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  link: boolean;
  orderedList: boolean;
  unorderedList: boolean;
};

export type UseEditorResult = {
  editorRef: React.RefObject<HTMLDivElement | null>;
  active: ActiveState;
  refreshActiveState: () => void;
  saveSelection: () => void;
  restoreSelection: () => boolean;
  hasSelection: () => boolean;
  toggleBold: () => void;
  toggleItalic: () => void;
  toggleUnderline: () => void;
  applyLink: (url: string) => void;
  toggleOrderedList: () => void;
  toggleUnorderedList: () => void;
  handleKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
};

const EMPTY_ACTIVE_STATE: ActiveState = {
  bold: false,
  italic: false,
  underline: false,
  link: false,
  orderedList: false,
  unorderedList: false
};

function isElement(node: Node | null): node is HTMLElement {
  return node?.nodeType === Node.ELEMENT_NODE;
}

function nodeIsInside(parent: HTMLElement, node: Node | null): boolean {
  return Boolean(node && (node === parent || parent.contains(node)));
}

function getNodeElement(node: Node | null): HTMLElement | null {
  if (!node) return null;
  return isElement(node) ? node : node.parentElement;
}

function tagName(node: Element): string {
  return node.tagName.toLowerCase();
}

function closestElement(node: Node | null, editor: HTMLElement, tagNames: string[]): HTMLElement | null {
  let current = getNodeElement(node);

  while (current && current !== editor) {
    if (tagNames.includes(tagName(current))) {
      return current;
    }
    current = current.parentElement;
  }

  return null;
}

function unwrapElement(element: HTMLElement) {
  const parent = element.parentNode;
  if (!parent) return;

  while (element.firstChild) {
    parent.insertBefore(element.firstChild, element);
  }

  parent.removeChild(element);
}

function selectNodeContents(node: Node) {
  const selection = window.getSelection();
  if (!selection) return;

  const range = document.createRange();
  range.selectNodeContents(node);
  selection.removeAllRanges();
  selection.addRange(range);
}

function setCaretInside(node: Node) {
  const selection = window.getSelection();
  if (!selection) return;

  const range = document.createRange();
  range.selectNodeContents(node);
  range.collapse(false);
  selection.removeAllRanges();
  selection.addRange(range);
}

function setCaretAfter(node: Node) {
  const selection = window.getSelection();
  if (!selection) return;

  const range = document.createRange();
  range.setStartAfter(node);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}

function getActiveRange(editor: HTMLElement, savedRange: Range | null): Range | null {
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

function createEmptyParagraph(): HTMLParagraphElement {
  const paragraph = document.createElement("p");
  paragraph.appendChild(document.createElement("br"));
  return paragraph;
}

function splitSelectionText(range: Range): string[] {
  const selected = range.toString();
  const lines = selected
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.length ? lines : [selected.trim()].filter(Boolean);
}

function replaceTag(elementToReplace: HTMLElement, nextTag: "ul" | "ol"): HTMLElement {
  const replacement = document.createElement(nextTag);

  while (elementToReplace.firstChild) {
    replacement.appendChild(elementToReplace.firstChild);
  }

  elementToReplace.replaceWith(replacement);
  return replacement;
}

function unwrapList(list: HTMLElement) {
  const parent = list.parentNode;
  if (!parent) return;

  const paragraphs: HTMLParagraphElement[] = [];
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

function insertBreakAtSelection(range: Range) {
  const br = document.createElement("br");
  range.deleteContents();
  range.insertNode(br);
  setCaretAfter(br);
}

export function useEditor(onContentChange?: () => void): UseEditorResult {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [active, setActive] = useState<ActiveState>(EMPTY_ACTIVE_STATE);

  const notifyChange = useCallback(() => {
    onContentChange?.();
  }, [onContentChange]);

  const saveSelection = useCallback(() => {
    const editor = editorRef.current;
    const selection = window.getSelection();

    if (!editor || !selection?.rangeCount) return;

    const range = selection.getRangeAt(0);
    if (nodeIsInside(editor, range.commonAncestorContainer)) {
      if (
        range.collapsed &&
        savedRangeRef.current &&
        !savedRangeRef.current.collapsed &&
        (document.activeElement !== editor || range.commonAncestorContainer === editor)
      ) {
        return;
      }

      savedRangeRef.current = range.cloneRange();
    }
  }, []);

  const restoreSelection = useCallback(() => {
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

  const hasSelection = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return false;

    const range = getActiveRange(editor, savedRangeRef.current);
    return Boolean(range && !range.collapsed && range.toString().trim());
  }, []);

  const refreshActiveState = useCallback(() => {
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

  const runCommand = useCallback(
    (callback: (editor: HTMLElement, range: Range) => void) => {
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

  const toggleInline = useCallback(
    (tag: "strong" | "em" | "u") => {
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

  const applyLink = useCallback(
    (url: string) => {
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

  const toggleList = useCallback(
    (listTag: "ul" | "ol") => {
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
            const item = document.createElement("li");
            item.textContent = line;
            list.appendChild(item);
          }

          const block = closestElement(range.commonAncestorContainer, editor, ["p", "div"]);
          if (block && block.textContent?.trim() === range.toString().trim()) {
            block.replaceWith(list);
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

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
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

  useEffect(() => {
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
