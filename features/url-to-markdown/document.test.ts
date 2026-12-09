import { describe, expect, it } from "vitest";

import {
  type ExtractedDocument,
  MAX_PREFILL_URL_LENGTH,
  formatPublished,
  llmTarget,
  toFileName,
  toLlmText,
  toMarkdown,
} from "./document";

const doc: ExtractedDocument = {
  url: "https://paulgraham.com/greatwork.html",
  site: "paulgraham.com",
  title: "How to Do Great Work",
  author: "Paul Graham",
  published: "2023-07-01",
  wordCount: 11460,
  content: "Body text.",
};

describe("toMarkdown (AC 13)", () => {
  it("puts the title and source URL above the body", () => {
    expect(toMarkdown(doc)).toBe(
      "# How to Do Great Work\n\n출처: https://paulgraham.com/greatwork.html · 저자: Paul Graham\n\nBody text.\n",
    );
  });

  it("omits the author when it is empty", () => {
    expect(toMarkdown({ ...doc, author: "" })).toContain(
      "출처: https://paulgraham.com/greatwork.html\n\nBody",
    );
  });
});

describe("toLlmText (AC 15)", () => {
  it("joins prompt and markdown with a blank line", () => {
    expect(toLlmText("요약해줘", "# T")).toBe("요약해줘\n\n# T");
  });

  it("sends only markdown without a prompt", () => {
    expect(toLlmText("  ", "# T")).toBe("# T");
  });
});

describe("llmTarget (AC 16, 17)", () => {
  it("prefills short text through ?q=", () => {
    expect(llmTarget("ChatGPT", "hi there")).toEqual({
      mode: "prefill",
      url: "https://chatgpt.com/?q=hi%20there",
    });
    expect(llmTarget("Claude", "hi").url).toBe("https://claude.ai/new?q=hi");
  });

  it("falls back to the clipboard once the full URL exceeds the limit", () => {
    const base = "https://claude.ai/new?q=";
    const fits = "a".repeat(MAX_PREFILL_URL_LENGTH - base.length);
    expect(llmTarget("Claude", fits).mode).toBe("prefill");
    expect(llmTarget("Claude", fits + "a")).toEqual({
      mode: "clipboard",
      url: "https://claude.ai/new",
    });
  });
});

describe("toFileName (AC 14)", () => {
  it("drops characters file names cannot hold and adds .md", () => {
    expect(toFileName('A/B: "C"?')).toBe("ab-c.md");
    expect(toFileName("How to Do Great Work")).toBe("how-to-do-great-work.md");
  });

  it("falls back when nothing is left", () => {
    expect(toFileName("???")).toBe("document.md");
  });
});

describe("formatPublished", () => {
  it("formats ISO dates in Korean and passes other text through", () => {
    expect(formatPublished("2023-07-01T00:00:00Z")).toBe("2023년 7월 1일");
    expect(formatPublished("July 2023")).toBe("July 2023");
    expect(formatPublished("")).toBe("");
  });
});
