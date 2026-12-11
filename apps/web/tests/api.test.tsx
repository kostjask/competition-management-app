import assert from "node:assert/strict";
import { test } from "node:test";
import { apiClient, decode, privateImageUrl } from "../src/api/client";
import { downloadDancerPhoto, uploadDancerPhoto } from "../src/api/images";
import { ApiError, toUiError } from "../src/api/error";
import { AuthResponseSchema } from "@dance/schemas";
const storage = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value), removeItem: (key: string) => storage.delete(key) } });

test("API client preserves semantic errors and handles network/non-JSON/multipart/204 responses", async t => {
  const original = globalThis.fetch; t.after(() => { globalThis.fetch = original; });
  globalThis.fetch = async () => new Response(JSON.stringify({ code: "FORBIDDEN", reason: "stageLocked", params: {}, issues: [], error: "PRIVATE" }), { status: 403 });
  await assert.rejects(apiClient.get("/test"), error => error instanceof ApiError && error.reason === "stageLocked" && error.code === "FORBIDDEN" && !error.message.includes("PRIVATE"));
  globalThis.fetch = async () => new Response("PRIVATE proxy error", { status: 502 });
  await assert.rejects(apiClient.get("/test"), error => error instanceof ApiError && toUiError(error).reason === "unexpected");
  globalThis.fetch = async () => { throw new TypeError("PRIVATE network"); };
  await assert.rejects(apiClient.get("/test"), error => error instanceof ApiError && error.reason === "network");
  globalThis.fetch = async () => new Response("not json");
  await assert.rejects(apiClient.get("/test"), error => error instanceof ApiError && error.reason === "invalidResponse");
  globalThis.fetch = async (_url, options) => { assert.ok(!new Headers(options?.headers).has("Content-Type")); assert.ok(options?.body instanceof FormData); return new Response(JSON.stringify({ success: true })); };
  await apiClient.upload("/images/events/e", new FormData());
  globalThis.fetch = async () => new Response(null, { status: 204 });
  assert.equal(await apiClient.delete("/test"), undefined);
  assert.throws(() => decode(AuthResponseSchema, { token: "not-a-session" }), error => error instanceof ApiError && error.reason === "invalidResponse");
});

test("private image client sends cookie credentials only to canonical API-origin images", async t => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; storage.clear(); });
  storage.set("auth_token", "synthetic-image-session");
  const url = "/uploads/users/00000000-0000-4000-8000-000000000000.webp";
  assert.equal(privateImageUrl(url, "/api/v1", "https://app.example.invalid"), "https://app.example.invalid" + url);
  assert.throws(() => privateImageUrl("https://foreign.invalid" + url, "/api/v1", "https://app.example.invalid"), error => error instanceof ApiError && error.reason === "invalidResponse");
  let requests = 0;
  globalThis.fetch = async (target, options) => {
    requests++;
    assert.equal(String(target), "http://localhost:4000" + url);
    assert.equal(new Headers(options?.headers).get("Authorization"), null);
    assert.equal(options?.credentials, "include");
    assert.equal(options?.redirect, "error"); assert.equal(options?.cache, "no-store");
    return new Response(new Uint8Array([1, 2, 3]), { headers: { "Content-Type": "image/webp" } });
  };
  assert.equal((await apiClient.image(url)).type, "image/webp");
  for (const invalid of ["https://foreign.example.invalid" + url, url + "?token=secret", "/uploads/payload.html", "http://[invalid", "//foreign.example.invalid" + url]) {
    await assert.rejects(apiClient.image(invalid), error => error instanceof ApiError && error.reason === "invalidResponse");
  }
  assert.equal(requests, 1, "Rejected URLs must never receive cookie credentials");
  globalThis.fetch = async () => new Response("active", { headers: { "Content-Type": "text/html" } });
  await assert.rejects(apiClient.image(url), error => error instanceof ApiError && error.reason === "invalidResponse");
  globalThis.fetch = async () => new Response(JSON.stringify({ code: "FORBIDDEN", reason: "ownershipRequired", params: {}, issues: [] }), { status: 403 });
  await assert.rejects(apiClient.image(url), error => error instanceof ApiError && error.reason === "ownershipRequired");
});

test("dancer photo upload and download carry exactly one event scope", async t => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  const url = "/uploads/dancers/00000000-0000-4000-8000-000000000000.webp";
  let requests = 0;
  globalThis.fetch = async (target, options) => {
    requests++;
    if (options?.method === "POST") {
      assert.equal(String(target), "/api/v1/images/dancers/dancer-id?eventId=event-id");
      assert.ok(options.body instanceof FormData);
      assert.ok(options.body.get("photo") instanceof File);
      return Response.json({ success: true, messageId: "saved", photoUrl: url });
    }
    assert.equal(String(target), "http://localhost:4000" + url + "?eventId=event-id");
    assert.equal(options?.credentials, "include");
    return new Response(new Uint8Array([1]), { headers: { "Content-Type": "image/webp" } });
  };
  const uploaded = await uploadDancerPhoto("event-id", "dancer-id", new File(["photo"], "photo.png"));
  assert.equal((await downloadDancerPhoto("event-id", uploaded.photoUrl)).type, "image/webp");
  for (const suffix of ["", "?eventId=", "?eventId=first&eventId=second", "?eventId=event-id&token=secret"]) {
    await assert.rejects(apiClient.image(url + suffix), error => error instanceof ApiError && error.reason === "invalidResponse");
  }
  assert.equal(requests, 2);
});
