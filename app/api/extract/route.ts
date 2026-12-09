import { extractFromUrl } from "@/features/url-to-markdown/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { url?: unknown };
  const url = typeof body.url === "string" ? body.url : "";
  return Response.json(await extractFromUrl(url));
}
