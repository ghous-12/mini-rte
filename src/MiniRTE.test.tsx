import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { MiniRTE } from "./MiniRTE";

function getEditor(): HTMLDivElement {
  return screen.getByRole("textbox", { name: "Rich text editor" }) as HTMLDivElement;
}

function findTextNode(root: Node, text: string): { node: Text; start: number } {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();

  while (current) {
    const index = current.textContent?.indexOf(text) ?? -1;
    if (index !== -1) {
      return { node: current as Text, start: index };
    }
    current = walker.nextNode();
  }

  throw new Error(`Text not found: ${text}`);
}

function selectEditorText(editor: HTMLDivElement, text: string) {
  const found = findTextNode(editor, text);
  const range = document.createRange();
  range.setStart(found.node, found.start);
  range.setEnd(found.node, found.start + text.length);

  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
  fireEvent.mouseUp(editor);
}

function mouseDownButton(label: string) {
  fireEvent.mouseDown(screen.getByRole("button", { name: label }));
}

describe("MiniRTE", () => {
  it("fires onChange when typing text", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="" />);

    const editor = getEditor();
    editor.innerHTML = "hello";
    fireEvent.input(editor);

    expect(onChange).toHaveBeenLastCalledWith("hello");
  });

  it("updates when controlled value changes", () => {
    function ControlledEditor() {
      const [value, setValue] = useState("hello");
      return (
        <>
          <button onClick={() => setValue("updated")} type="button">
            Update
          </button>
          <MiniRTE onChange={setValue} value={value} />
        </>
      );
    }

    render(<ControlledEditor />);
    fireEvent.click(screen.getByRole("button", { name: "Update" }));

    expect(getEditor().textContent).toContain("updated");
  });

  it("toggles bold from the toolbar", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    mouseDownButton("Bold");

    expect(onChange).toHaveBeenLastCalledWith("**hello**");
  });

  it("toggles italic from the toolbar", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    mouseDownButton("Italic");

    expect(onChange).toHaveBeenLastCalledWith("_hello_");
  });

  it("toggles underline from the toolbar", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    mouseDownButton("Underline");

    expect(onChange).toHaveBeenLastCalledWith("<u>hello</u>");
  });

  it("shows a link hint when no text is selected", () => {
    render(<MiniRTE onChange={vi.fn()} value="hello" />);

    mouseDownButton("Link");

    expect(screen.getByText("Select text first")).toBeTruthy();
  });

  it("wraps selected text in a link", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    mouseDownButton("Link");
    fireEvent.change(screen.getByLabelText("Link URL"), {
      target: { value: "https://example.com" }
    });
    mouseDownButton("Apply");

    expect(onChange).toHaveBeenLastCalledWith("[hello](https://example.com)");
  });

  it("toggles unordered lists from the toolbar", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    mouseDownButton("Bullet list");

    expect(onChange).toHaveBeenLastCalledWith("- hello");
  });

  it("toggles ordered lists from the toolbar", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    mouseDownButton("Numbered list");

    expect(onChange).toHaveBeenLastCalledWith("1. hello");
  });

  it("handles Ctrl+B", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    fireEvent.keyDown(editor, { ctrlKey: true, key: "b" });

    expect(onChange).toHaveBeenLastCalledWith("**hello**");
  });

  it("handles Cmd/Ctrl+I", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    fireEvent.keyDown(editor, { metaKey: true, key: "i" });

    expect(onChange).toHaveBeenLastCalledWith("_hello_");
  });

  it("handles Ctrl+U", () => {
    const onChange = vi.fn();
    render(<MiniRTE onChange={onChange} value="hello" />);

    const editor = getEditor();
    selectEditorText(editor, "hello");
    fireEvent.keyDown(editor, { ctrlKey: true, key: "u" });

    expect(onChange).toHaveBeenLastCalledWith("<u>hello</u>");
  });
});
