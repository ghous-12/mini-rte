import { describe, expect, it } from "vitest";
import { htmlToMarkdown, markdownToHtml, normalizeHtml } from "./serializer";

describe("serializer", () => {
  it("serializes plain text", () => {
    expect(markdownToHtml("hello")).toBe("<p>hello</p>");
    expect(htmlToMarkdown("<p>hello</p>")).toBe("hello");
  });

  it("serializes bold", () => {
    expect(markdownToHtml("**hello**")).toBe("<p><strong>hello</strong></p>");
    expect(htmlToMarkdown("<p><strong>hello</strong></p>")).toBe("**hello**");
  });

  it("serializes italic", () => {
    expect(markdownToHtml("_hello_")).toBe("<p><em>hello</em></p>");
    expect(htmlToMarkdown("<p><em>hello</em></p>")).toBe("_hello_");
  });

  it("serializes underline as raw HTML in markdown", () => {
    expect(markdownToHtml("<u>hello</u>")).toBe("<p><u>hello</u></p>");
    expect(htmlToMarkdown("<p><u>hello</u></p>")).toBe("<u>hello</u>");
  });

  it("serializes links", () => {
    expect(markdownToHtml("[site](https://example.com)")).toBe(
      '<p><a href="https://example.com">site</a></p>'
    );
    expect(htmlToMarkdown('<p><a href="https://example.com">site</a></p>')).toBe(
      "[site](https://example.com)"
    );
  });

  it("serializes unordered lists", () => {
    expect(markdownToHtml("- one\n- two")).toBe("<ul><li>one</li><li>two</li></ul>");
    expect(htmlToMarkdown("<ul><li>one</li><li>two</li></ul>")).toBe("- one\n- two");
  });

  it("serializes ordered lists", () => {
    expect(markdownToHtml("1. one\n2. two")).toBe("<ol><li>one</li><li>two</li></ol>");
    expect(htmlToMarkdown("<ol><li>one</li><li>two</li></ol>")).toBe("1. one\n2. two");
  });

  it("supports bold and italic nesting", () => {
    expect(markdownToHtml("**_hello_**")).toBe("<p><strong><em>hello</em></strong></p>");
    expect(htmlToMarkdown("<p><strong><em>hello</em></strong></p>")).toBe("**_hello_**");
  });

  it("supports links inside list items", () => {
    expect(markdownToHtml("- [site](https://example.com)")).toBe(
      '<ul><li><a href="https://example.com">site</a></li></ul>'
    );
    expect(htmlToMarkdown('<ul><li><a href="https://example.com">site</a></li></ul>')).toBe(
      "- [site](https://example.com)"
    );
  });

  it("round trips markdown to HTML to markdown", () => {
    const markdown = "**_hello_** [site](https://example.com)\n\n- <u>one</u>\n- two";
    expect(htmlToMarkdown(markdownToHtml(markdown))).toBe(markdown);
  });

  it("round trips practical HTML to markdown to HTML", () => {
    const html =
      '<p><strong>Hello</strong> <em>there</em> <u>friend</u></p><ol><li><a href="https://example.com">site</a></li></ol>';
    expect(markdownToHtml(htmlToMarkdown(html))).toBe(normalizeHtml(html));
  });

  it("normalizes unsupported or unsafe HTML", () => {
    expect(normalizeHtml('<p onclick="bad()">Hi<script>alert(1)</script><img src=x></p>')).toBe(
      "<p>Hi</p>"
    );
    expect(normalizeHtml('<a href="javascript:alert(1)">bad</a>')).toBe('<a href="">bad</a>');
  });
});
