import type { CmsDocument } from "@dance/schemas";
import { contentApi } from "../../api/content";
import { ApiError } from "../../api/error";

export type Pending = { documentId: string; version: number; operationId: string; path: string; body: Record<string, unknown>; file?: File; conflict?: boolean };

export type Recovery = {
  pending?: Pending;
  compared?: CmsDocument;
  ack?: Awaited<ReturnType<typeof contentApi.receipt>>;
  retryAllowed?: boolean;
};

function missing(error: unknown) {
  return error instanceof ApiError && error.statusCode === 404;
}

export async function checkReceipt(pending: Pending): Promise<Recovery> {
  let targetId = pending.documentId;
  const initializing = pending.version === 0;
  if (initializing) {
    const listing = await contentApi.index();
    const existing = listing.documents.find(row => row.kind === pending.body.kind);
    if (!existing) return { pending, retryAllowed: !pending.conflict };
    targetId = existing.id;
  }

  let ack;
  try {
    ack = await contentApi.receipt(targetId, pending.operationId);
  } catch (error) {
    if (!missing(error)) throw error;
  }
  let compared;
  try {
    compared = await contentApi.detail(targetId);
  } catch (error) {
    if (initializing && !ack && missing(error)) return { pending, retryAllowed: !pending.conflict };
    throw error;
  }
  return { pending, ack, compared, retryAllowed: !ack && !pending.conflict && compared.version === pending.version };
}
