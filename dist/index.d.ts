import * as react from 'react';

type MiniRTEFormat = "markdown" | "html";
declare function markdownToHtml(markdown: string): string;
declare function htmlToMarkdown(html: string): string;
declare function normalizeHtml(html: string): string;

type MiniRTEProps = {
    value: string;
    onChange: (value: string) => void;
    format?: MiniRTEFormat;
    placeholder?: string;
    className?: string;
    toolbarClassName?: string;
    editorClassName?: string;
    autoFocus?: boolean;
};
declare function MiniRTE({ value, onChange, format, placeholder, className, toolbarClassName, editorClassName, autoFocus }: MiniRTEProps): react.JSX.Element;

export { MiniRTE, type MiniRTEProps, htmlToMarkdown, markdownToHtml, normalizeHtml };
