import { useState } from "react";
import { MiniRTE } from "mini-rte";

const initialMarkdown = "**Bold** text with _italic_, <u>underline</u>, and [a link](https://example.com).\n\n- One\n- Two";
const initialHtml =
  '<p><strong>Bold</strong> text with <em>italic</em>, <u>underline</u>, and <a href="https://example.com">a link</a>.</p><ul><li>One</li><li>Two</li></ul>';

export function Demo() {
  const [markdown, setMarkdown] = useState(initialMarkdown);
  const [html, setHtml] = useState(initialHtml);

  return (
    <main className="mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-8 lg:grid-cols-2">
      <section className="space-y-3">
        <div>
          <h1 className="text-xl font-semibold tracking-normal">Markdown output</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Underline is preserved as raw HTML.</p>
        </div>
        <MiniRTE format="markdown" onChange={setMarkdown} value={markdown} />
        <pre className="min-h-40 overflow-auto rounded-md border border-zinc-200 bg-white p-3 text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
          {markdown}
        </pre>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold tracking-normal">HTML output</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Only the supported tags are emitted.</p>
        </div>
        <MiniRTE format="html" onChange={setHtml} value={html} />
        <pre className="min-h-40 overflow-auto rounded-md border border-zinc-200 bg-white p-3 text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
          {html}
        </pre>
      </section>
    </main>
  );
}
