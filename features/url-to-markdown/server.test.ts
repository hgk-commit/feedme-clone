// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { extractFromUrl } from "./server";

function stubFetch(response: Response | Error) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      if (response instanceof Error) throw response;
      return response;
    }),
  );
}

afterEach(() => vi.unstubAllGlobals());

const article = `<!doctype html><html><head><title>Hello Post</title>
<meta name="author" content="Jane Doe"></head><body><nav>menu</nav>
<article><h1>Hello Post</h1><p>${"Real paragraph text here. ".repeat(40)}</p>
<ul><li>one</li><li>two</li></ul></article></body></html>`;

describe("extractFromUrl", () => {
  it("returns metadata and Markdown for an HTML article (AC 1, 2)", async () => {
    stubFetch(
      new Response(article, { headers: { "content-type": "text/html" } }),
    );
    const result = await extractFromUrl("https://example.com/post");
    expect(result.kind).toBe("ok");
    if (result.kind !== "ok") return;
    expect(result.doc.title).toBe("Hello Post");
    expect(result.doc.content).toContain("Real paragraph text");
    expect(result.doc.content).not.toContain("menu");
    expect(result.doc.wordCount).toBeGreaterThan(0);
  });

  it("reports an invalid address without fetching (AC 6)", async () => {
    stubFetch(new Error("should not run"));
    expect(await extractFromUrl("not a url")).toEqual({
      kind: "fetch-failed",
      status: "잘못된 주소",
    });
  });

  it("reports the HTTP status for 4xx/5xx (AC 6)", async () => {
    stubFetch(new Response("", { status: 404, statusText: "Not Found" }));
    expect(await extractFromUrl("https://example.com/x")).toEqual({
      kind: "fetch-failed",
      status: "404 Not Found",
    });
  });

  it("reports network errors and non-HTML responses (AC 6)", async () => {
    stubFetch(new TypeError("fetch failed"));
    expect(await extractFromUrl("https://example.com")).toMatchObject({
      status: "네트워크 오류",
    });
    stubFetch(
      new Response("%PDF", { headers: { "content-type": "application/pdf" } }),
    );
    expect(await extractFromUrl("https://example.com/a.pdf")).toMatchObject({
      status: "HTML이 아닌 응답 (application/pdf)",
    });
  });

  it("reports an empty body (AC 7)", async () => {
    stubFetch(
      new Response("<html><body><div id=root></div></body></html>", {
        headers: { "content-type": "text/html" },
      }),
    );
    expect(await extractFromUrl("https://app.example.com")).toEqual({
      kind: "empty",
    });
  });
});
