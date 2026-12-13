import { Marked, type Tokens } from "marked";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const safeUrl = (href: string) => (/^(https?:|mailto:|tel:|\/|#)/i.test(href.trim()) ? href.trim() : "#");

/**
 * Markdown → HTML for blog posts. Raw HTML in the text is shown as text, links only allow
 * http(s)/mailto/tel/relative URLs, and external links open in a new tab.
 */
const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html({ text }: Tokens.HTML | Tokens.Tag) {
      return escape(text);
    },
    link({ href, title, tokens }: Tokens.Link) {
      const url = safeUrl(href);
      const external = /^https?:/i.test(url) && !/^https?:\/\/(www\.)?aixpertslabs\.com/i.test(url);
      const text = this.parser.parseInline(tokens);
      return `<a href="${escape(url)}"${title ? ` title="${escape(title)}"` : ""}${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}</a>`;
    },
    image({ href, title, text }: Tokens.Image) {
      return `<img src="${escape(safeUrl(href))}" alt="${escape(text)}"${title ? ` title="${escape(title)}"` : ""} loading="lazy" />`;
    },
  },
});

export const renderMarkdown = (md: string) => marked.parse(md || "", { async: false }) as string;

/** Rough reading time in minutes (200 words a minute). */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 200));
