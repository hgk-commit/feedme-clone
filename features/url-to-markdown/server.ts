import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

import type { ExtractResult } from "./document";

const FETCH_TIMEOUT_MS = 15_000;

/** Fetch a public page on the server and extract its main content as Markdown. */
export async function extractFromUrl(raw: string): Promise<ExtractResult> {
  let url: URL;
  try {
    url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
  } catch {
    return { kind: "fetch-failed", status: "잘못된 주소" };
  }

  let res: Response;
  try {
    res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
        accept: "text/html,application/xhtml+xml",
      },
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return {
      kind: "fetch-failed",
      status: timedOut ? "15초 안에 응답이 없음" : "네트워크 오류",
    };
  }

  if (!res.ok) {
    return {
      kind: "fetch-failed",
      status: `${res.status} ${res.statusText}`.trim(),
    };
  }

  const type = res.headers.get("content-type") ?? "";
  if (!/text\/html|application\/xhtml\+xml/i.test(type)) {
    return {
      kind: "fetch-failed",
      status: `HTML이 아닌 응답 (${type.split(";")[0] || "형식 없음"})`,
    };
  }

  const finalUrl = res.url || url.href;
  let result: Awaited<ReturnType<typeof Defuddle>>;
  try {
    const { document } = parseHTML(await res.text());
    result = await Defuddle(document as unknown as Document, finalUrl, {
      markdown: true,
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return {
      kind: "fetch-failed",
      status: timedOut ? "15초 안에 응답이 없음" : "본문을 읽는 중 오류",
    };
  }

  const content = (result.content ?? "").trim();
  if (!content) return { kind: "empty" };

  return {
    kind: "ok",
    doc: {
      url: finalUrl,
      site: result.site || result.domain || new URL(finalUrl).hostname,
      title: result.title || new URL(finalUrl).hostname,
      author: result.author ?? "",
      published: result.published ?? "",
      wordCount: result.wordCount ?? 0,
      content,
    },
  };
}
