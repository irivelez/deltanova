import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../app/api/signal/route.ts";

const event = { event: "compare", page: "changes", lang: "es", source: "qa" };
async function post(data, origin = "http://127.0.0.1:3148") {
  const body = JSON.stringify(data);
  const req = new Request("http://localhost:3148/api/signal", {
    method: "POST",
    body,
    headers: {
      "content-length": String(Buffer.byteLength(body)),
      host: "127.0.0.1:3148",
      origin,
    },
  });
  return (await POST(req)).status;
}
test("logs only permitted events behind the public host", async () => {
  assert.equal(await post(event), 204);
  assert.equal(await post(event, "https://other.example"), 403);
});
test("rejects unexpected payloads, including document data", async () => {
  assert.equal(await post({ ...event, before: "private" }), 400);
  assert.equal(await post({ ...event, source: "unknown" }), 400);
  assert.equal(await post({ ...event, event: "x".repeat(300) }), 400);
});
