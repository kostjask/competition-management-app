import { createHash } from "node:crypto";

export function jsonDigest(value: unknown): string {
  const normalize = (node: unknown): unknown => Array.isArray(node) ? node.map(normalize) : node && typeof node === "object"
    ? Object.fromEntries(Object.entries(node).sort(([a], [b]) => a.localeCompare(b)).map(([key, row]) => [key, normalize(row)])) : node;
  return createHash("sha256").update(JSON.stringify(normalize(value))).digest("hex");
}
