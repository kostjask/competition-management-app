import { decode } from "./client.js";
import { apiClient } from "./client.js";
import { DancerSchema, DancersSchema, CreateDancerBodySchema, UpdateDancerBodySchema, DancerArchiveBodySchema, type Dancer, type CreateDancerInput, type UpdateDancerInput } from "@dance/schemas";
import type { z } from "zod";

export type { Dancer } from "@dance/schemas";
export type CreateDancerRequest = CreateDancerInput;
export type UpdateDancerRequest = UpdateDancerInput;

const collectionPath = (eventId: string, studioId: string) => `/events/${encodeURIComponent(eventId)}/studios/${encodeURIComponent(studioId)}/dancers`;
const itemPath = (eventId: string, studioId: string, dancerId: string) => `${collectionPath(eventId, studioId)}/${encodeURIComponent(dancerId)}`;

export const getDancers = async (eventId: string, studioId: string): Promise<Dancer[]> =>
  decode(DancersSchema, await apiClient.get(collectionPath(eventId, studioId)));

export const getDancer = async (eventId: string, studioId: string, dancerId: string): Promise<Dancer> =>
  decode(DancerSchema, await apiClient.get(itemPath(eventId, studioId, dancerId)));

export const createDancer = async (eventId: string, studioId: string, body: CreateDancerRequest): Promise<Dancer> =>
  decode(DancerSchema, await apiClient.post(collectionPath(eventId, studioId), CreateDancerBodySchema.parse(body)));

export const updateDancer = async (eventId: string, studioId: string, dancerId: string, body: UpdateDancerRequest): Promise<Dancer> =>
  decode(DancerSchema, await apiClient.patch(itemPath(eventId, studioId, dancerId), UpdateDancerBodySchema.parse(body)));

export const deleteDancer = async (eventId: string, studioId: string, dancerId: string, body: z.infer<typeof DancerArchiveBodySchema>): Promise<void> => {
  await apiClient.delete(itemPath(eventId, studioId, dancerId), DancerArchiveBodySchema.parse(body));
};
