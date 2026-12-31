// Store only fixed categories in the existing runtime log. Never accept document text.
import { z } from "zod";
const schema = z
  .object({
    event: z.enum([
      "view",
      "decision",
      "example",
      "compare",
      "review",
      "export",
      "method",
      "estimate",
      "calendar",
      "email",
      "frontier",
    ]),
    page: z.enum(["home", "changes", "pilot"]),
    lang: z.enum(["es", "en"]),
    source: z.enum(["linkedin", "x", "direct", "qa", "frontier", "other"]),
  })
  .strict();
export async function POST(request: Request) {
  const size = Number(request.headers.get("content-length"));
  if (size < 1 || size > 220 || !Number.isInteger(size))
    return new Response(null, { status: 400 });
  const origin = request.headers.get("origin");
  // Next can normalize a loopback URL to localhost. Match the public Host
  // that the browser used, and reject cross-site submissions.
  const host = request.headers.get("host");
  const site = request.headers.get("sec-fetch-site");
  if (
    !host ||
    (site && site !== "same-origin") ||
    (origin !== "https://" + host && origin !== "http://" + host)
  )
    return new Response(null, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  console.info("[journey]", JSON.stringify(parsed.data));
  return new Response(null, { status: 204 });
}
