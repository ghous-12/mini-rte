import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  BoldIcon,
  BulletListIcon,
  ItalicIcon,
  LinkIcon,
  NumberedListIcon,
  UnderlineIcon
} from "./icons";
import { htmlToMarkdown, markdownToHtml, normalizeHtml, type MiniRTEFormat } from "./serializer";
import { useEditor } from "./useEditor";

export type MiniRTEProps = {
  value: string;
  onChange: (value: string) => void;
  format?: MiniRTEFormat;
  placeholder?: string;
  className?: string;
  toolbarClassName?: string;
  editorClassName?: string;
  autoFocus?: boolean;
};

type ToolbarButtonProps = {
  label: string;
  active?: boolean;
  children: ReactNode;
  onMouseDown: () => void;
};

const EMPTY_HTML = "<p><br></p>";

function cx(...classes: Array<string | false | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

function valueToHtml(value: string, format: MiniRTEFormat): string {
  const html = format === "markdown" ? markdownToHtml(value) : normalizeHtml(value);
  return html || EMPTY_HTML;
}

function isEditorEmpty(element: HTMLDivElement | null): boolean {
  if (!element) return true;

  const text = element.textContent?.replace(/\u200b/g, "").trim() ?? "";
  const hasListItem = Boolean(element.querySelector("li"));
  return !text && !hasListItem;
}

function ToolbarButton({ label, active = false, children, onMouseDown }: ToolbarButtonProps) {
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      className={cx(
        "inline-flex h-9 w-9 items-center justify-center rounded-md border text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950",
        active
          ? "border-sky-300 bg-sky-100 text-sky-800 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-100"
          : "border-transparent text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
      )}
      onMouseDown={(event) => {
        event.preventDefault();
        onMouseDown();
      }}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}

export function MiniRTE({
  value,
  onChange,
  format = "markdown",
  placeholder = "Write something...",
  className,
  toolbarClassName,
  editorClassName,
  autoFocus = false
}: MiniRTEProps) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [hint, setHint] = useState("");
  const [empty, setEmpty] = useState(true);
  const lastOutputRef = useRef(value);
  const previousFormatRef = useRef(format);
  const previousValueRef = useRef(value);
  const initializedRef = useRef(false);
  const initialHtmlRef = useRef<string | null>(null);
  const onContentChangeRef = useRef<() => void>(() => {});

  if (initialHtmlRef.current === null) {
    initialHtmlRef.current = valueToHtml(value, format);
  }

  const editor = useEditor(() => onContentChangeRef.current());
  const emitChange = useCallback(() => {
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

  useEffect(() => {
    onContentChangeRef.current = emitChange;
  }, [emitChange]);

  useLayoutEffect(() => {
    const node = editor.editorRef.current;
    if (!node || initializedRef.current) return;

    node.innerHTML = initialHtmlRef.current ?? EMPTY_HTML;
    initializedRef.current = true;
    setEmpty(isEditorEmpty(node));
  }, [editor.editorRef]);

  useEffect(() => {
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

  useEffect(() => {
    if (autoFocus) {
      editor.editorRef.current?.focus();
    }
  }, [autoFocus, editor.editorRef]);

  const openLinkPopover = useCallback(() => {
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

  const applyLink = useCallback(() => {
    const trimmed = linkUrl.trim();
    if (!trimmed) return;

    editor.restoreSelection();
    editor.applyLink(trimmed);
    setLinkOpen(false);
    setLinkUrl("");
    setHint("");
  }, [editor, linkUrl]);

  const runToolbarAction = useCallback(
    (action: () => void) => {
      editor.saveSelection();
      setHint("");
      setLinkOpen(false);
      action();
    },
    [editor]
  );

  const captureSelectionActivity = useCallback(() => {
    editor.saveSelection();
    editor.refreshActiveState();
  }, [editor]);

  return (
    <div
      className={cx(
        "rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50",
        className
      )}
    >
      <div
        className={cx(
          "flex flex-wrap items-center gap-1 border-b border-zinc-200 p-2 dark:border-zinc-800",
          toolbarClassName
        )}
      >
        <ToolbarButton
          active={editor.active.bold}
          label="Bold"
          onMouseDown={() => runToolbarAction(editor.toggleBold)}
        >
          <BoldIcon />
        </ToolbarButton>
        <ToolbarButton
          active={editor.active.italic}
          label="Italic"
          onMouseDown={() => runToolbarAction(editor.toggleItalic)}
        >
          <ItalicIcon />
        </ToolbarButton>
        <ToolbarButton
          active={editor.active.underline}
          label="Underline"
          onMouseDown={() => runToolbarAction(editor.toggleUnderline)}
        >
          <UnderlineIcon />
        </ToolbarButton>
        <ToolbarButton active={editor.active.link} label="Link" onMouseDown={openLinkPopover}>
          <LinkIcon />
        </ToolbarButton>
        <span className="mx-1 h-6 w-px bg-zinc-200 dark:bg-zinc-800" />
        <ToolbarButton
          active={editor.active.unorderedList}
          label="Bullet list"
          onMouseDown={() => runToolbarAction(editor.toggleUnorderedList)}
        >
          <BulletListIcon />
        </ToolbarButton>
        <ToolbarButton
          active={editor.active.orderedList}
          label="Numbered list"
          onMouseDown={() => runToolbarAction(editor.toggleOrderedList)}
        >
          <NumberedListIcon />
        </ToolbarButton>
      </div>

      <div className="relative">
        {empty ? (
          <span className="pointer-events-none absolute left-4 top-3 text-sm text-zinc-400 dark:text-zinc-500">
            {placeholder}
          </span>
        ) : null}
        <div
          ref={editor.editorRef}
          aria-label="Rich text editor"
          aria-multiline="true"
          className={cx(
            "min-h-40 w-full px-4 py-3 text-sm leading-6 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 dark:focus-visible:ring-sky-400 [&_a]:text-sky-700 [&_a]:underline dark:[&_a]:text-sky-300 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6",
            editorClassName
          )}
          contentEditable
          onBlur={() => {
            editor.saveSelection();
          }}
          onFocus={() => {
            setHint("");
            editor.refreshActiveState();
          }}
          onInput={emitChange}
          onKeyDown={editor.handleKeyDown}
          onKeyUp={captureSelectionActivity}
          onMouseUp={captureSelectionActivity}
          role="textbox"
          suppressContentEditableWarning
          tabIndex={0}
        />
      </div>

      {linkOpen ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200 p-2 dark:border-zinc-800">
          <input
            aria-label="Link URL"
            autoFocus
            className="h-9 min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            onChange={(event) => setLinkUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }

              if (event.key === "Escape") {
                setLinkOpen(false);
                setLinkUrl("");
              }
            }}
            placeholder="https://example.com"
            value={linkUrl}
          />
          <button
            className="h-9 rounded-md bg-sky-600 px-3 text-sm font-medium text-white hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            onMouseDown={(event) => {
              event.preventDefault();
              applyLink();
            }}
            type="button"
          >
            Apply
          </button>
          <button
            className="h-9 rounded-md border border-zinc-300 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            onMouseDown={(event) => {
              event.preventDefault();
              setLinkOpen(false);
              setLinkUrl("");
            }}
            type="button"
          >
            Cancel
          </button>
        </div>
      ) : null}

      {hint ? (
        <div className="border-t border-zinc-200 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          {hint}
        </div>
      ) : null}
    </div>
  );
}
