# mini-rte

`mini-rte` is a minimal, zero-runtime-dependency rich text editor for React. It covers the small formatting set many apps actually need: bold, italic, underline, links, ordered lists, and unordered lists.

It uses a `contentEditable` element internally, implements formatting with DOM Selection and Range APIs, and emits either constrained HTML or small-scope markdown.

## Install

```sh
npm install mini-rte
```

React and ReactDOM are peer dependencies:

```sh
npm install react react-dom
```

## Basic Usage

```tsx
import { useState } from "react";
import { MiniRTE } from "mini-rte";

export function EditorExample() {
  const [value, setValue] = useState("Write **something** small.");

  return <MiniRTE value={value} onChange={setValue} format="markdown" />;
}
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | Required | Controlled editor value. Interpreted as markdown or HTML based on `format`. |
| `onChange` | `(value: string) => void` | Required | Called with the serialized value after edits. |
| `format` | `"markdown" \| "html"` | `"markdown"` | Chooses public output format. |
| `placeholder` | `string` | `"Write something..."` | Placeholder text shown when the editor is empty. |
| `className` | `string` | `undefined` | Extra classes for the outer wrapper. |
| `toolbarClassName` | `string` | `undefined` | Extra classes for the toolbar. |
| `editorClassName` | `string` | `undefined` | Extra classes for the editable surface. |
| `autoFocus` | `boolean` | `false` | Focuses the editor after mount. |

## Output Formats

`format="markdown"` emits markdown for supported formatting:

```md
**bold**
_italic_
[link](https://example.com)
- unordered item
1. ordered item
```

Markdown has no native underline syntax, so underline is preserved as raw HTML:

```md
<u>underlined text</u>
```

`format="html"` emits sanitized, constrained HTML using only these tags:

```html
<strong> <em> <u> <a href=""> <ul> <ol> <li> <br> <p>
```

Unsupported tags and unsafe link URLs are stripped or escaped.

## Tailwind Styling

The component is styled with Tailwind utility classes and ships no CSS file. In apps that purge Tailwind classes, make sure your Tailwind `content` configuration scans the package, for example:

```js
export default {
  content: ["./src/**/*.{ts,tsx}", "./node_modules/mini-rte/dist/**/*.{js,cjs}"]
};
```

You can override the wrapper, toolbar, and editor classes with `className`, `toolbarClassName`, and `editorClassName`.

## Controlled Component

`MiniRTE` is controlled. Store the value in your component state and pass every change back through `value`:

```tsx
const [value, setValue] = useState("");

<MiniRTE value={value} onChange={setValue} />;
```

When `value` changes externally, the editor updates its internal HTML and preserves the cursor when possible.

## What This Is NOT For

`mini-rte` intentionally does not support:

- images
- tables
- headings
- code blocks
- embeds
- colors, fonts, or alignment
- complex collaborative editing

For those advanced cases, use TipTap, Slate, Lexical, or a similar full editor framework.

## Development

```sh
npm install
npm test
npm run build
npm run dev
```

The demo runs with Vite and shows markdown and HTML editors side by side with live raw output.
