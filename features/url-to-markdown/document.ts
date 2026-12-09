// Pure helpers shared by the server route and the client screen.

export type ExtractedDocument = {
  url: string;
  site: string;
  title: string;
  author: string;
  published: string;
  wordCount: number;
  content: string;
};

export type ExtractResult =
  | { kind: "ok"; doc: ExtractedDocument }
  | { kind: "fetch-failed"; status: string }
  | { kind: "empty" };

export type LlmService = "ChatGPT" | "Claude";

/** Full opened URL length at or below this stays a `?q=` prefill. */
export const MAX_PREFILL_URL_LENGTH = 8000;

const LLM_BASE: Record<LlmService, string> = {
  ChatGPT: "https://chatgpt.com/",
  Claude: "https://claude.ai/new",
};

/** Markdown used by copy and download: title, source line, then the body. */
export function toMarkdown(doc: ExtractedDocument): string {
  const source = doc.author
    ? `출처: ${doc.url} · 저자: ${doc.author}`
    : `출처: ${doc.url}`;
  return `# ${doc.title}\n\n${source}\n\n${doc.content.trim()}\n`;
}

/** Text handed to an LLM: optional prompt, a blank line, then the Markdown. */
export function toLlmText(prompt: string, markdown: string): string {
  const p = prompt.trim();
  return p ? `${p}\n\n${markdown}` : markdown;
}

/**
 * Decide how to open an LLM. Short text is prefilled through `?q=`;
 * text whose full URL would exceed the limit goes through the clipboard
 * and opens an empty new conversation instead.
 */
export function llmTarget(
  service: LlmService,
  text: string,
): { mode: "prefill" | "clipboard"; url: string } {
  const base = LLM_BASE[service];
  const prefill = `${base}?q=${encodeURIComponent(text)}`;
  return prefill.length <= MAX_PREFILL_URL_LENGTH
    ? { mode: "prefill", url: prefill }
    : { mode: "clipboard", url: base };
}

/** File name from the page title without characters file systems reject. */
export function toFileName(title: string): string {
  const base = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/^\.+/, "")
    .toLowerCase();
  return `${base || "document"}.md`;
}

/** "2023-07-01T00:00:00Z" → "2023년 7월 1일"; unparseable values pass through. */
export function formatPublished(value: string): string {
  const v = value.trim();
  if (!v) return "";
  const m = v.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (!m) return v;
  const [, y, mo, d] = m;
  return d
    ? `${y}년 ${Number(mo)}월 ${Number(d)}일`
    : `${y}년 ${Number(mo)}월`;
}
