import type { Response } from "express";

export type RequestFailure = "unexpected" | "database_unavailable" | "public_read_unavailable";
export const observations = new WeakMap<Response, { failure?: RequestFailure }>();

export function markRequestFailure(res: Response, failure: RequestFailure): void {
  const observation = observations.get(res);
  if (observation) observation.failure = failure;
}
