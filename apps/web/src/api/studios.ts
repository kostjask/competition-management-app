import { decode } from "./client.js";
import { apiClient } from "./client.js";
import {
  StudioSchema, StudiosSchema, StudioRepresentativeSchema, StudioRegistrationSchema, StudioRegistrationsSchema,
  StudioCommandSchema, StudioCommandReceiptSchema, StudioReviewSchema,
  type Studio, type StudioRepresentative, type StudioRegistration,
  type CreateStudioRegistrationInput, type UpdateStudioRegistrationInput,
  type UpdateStudioInput, type UpdateRepresentativeInput, type UpdateStudioApprovalInput,
  ApplicationReviewSchema, type ApplicationReview, ApplicationEstimateRevisionSchema, type SaveApplicationEstimates,
} from "@dance/schemas";
import type { z } from "zod";

export type { Studio } from "@dance/schemas";
export type StudioWithRegistration = Studio;
export type CreateStudioRequest = CreateStudioRegistrationInput;
export type UpdateStudioRequest = UpdateStudioInput;
export type UpdateRegistrationRequest = UpdateStudioRegistrationInput;
export type UpdateRepresentativeRequest = UpdateRepresentativeInput;
const studioPath = (studioId: string) => `/studios/${encodeURIComponent(studioId)}`;
const registrationsPath = (eventId: string) => `/events/${encodeURIComponent(eventId)}/studio-registrations`;
export const saveApplicationEstimates = async (eventId: string, studioId: string, body: SaveApplicationEstimates) =>
  decode(ApplicationEstimateRevisionSchema, await apiClient.patch(`${registrationsPath(eventId)}/${encodeURIComponent(studioId)}/estimates`, body));
export const getApplicationReview = async (eventId: string, studioId: string): Promise<ApplicationReview> =>
  decode(ApplicationReviewSchema, await apiClient.get(`${registrationsPath(eventId)}/${encodeURIComponent(studioId)}/review`));
export const getStudioReview = async (studioId: string) =>
  decode(StudioReviewSchema, await apiClient.get(`${studioPath(studioId)}/review`));
export const retryStudioReviewNotification = async (studioId: string, notificationId: string): Promise<void> => {
  await apiClient.post(`${studioPath(studioId)}/review/${encodeURIComponent(notificationId)}/retry`, {});
};
export const retryReviewNotification = async (eventId: string, studioId: string, notificationId: string): Promise<void> => {
  await apiClient.post(`${registrationsPath(eventId)}/${encodeURIComponent(studioId)}/review/${encodeURIComponent(notificationId)}/retry`, {});
};

/** Event applications; each result includes a studio summary. */
export const getStudios = async (eventId: string): Promise<StudioRegistration[]> =>
  decode(StudioRegistrationsSchema, await apiClient.get(registrationsPath(eventId)));
/** Studio profiles visible to the current member/admin, independent of application approval. */
export const getMyStudios = async (): Promise<Studio[]> =>
  decode(StudiosSchema, await apiClient.get("/studios"));
export const getStudio = async (studioId: string): Promise<Studio> =>
  decode(StudioSchema, await apiClient.get(studioPath(studioId)));
export const createStudio = async (eventId: string, body: CreateStudioRequest): Promise<StudioRegistration> =>
  decode(StudioRegistrationSchema, await apiClient.post<CreateStudioRequest>(registrationsPath(eventId), body));
export const updateStudio = async (studioId: string, body: UpdateStudioRequest) =>
  decode(StudioCommandReceiptSchema, await apiClient.patch(studioPath(studioId), body));
export const updateStudioRegistration = async (eventId: string, studioId: string, body: UpdateRegistrationRequest): Promise<StudioRegistration> =>
  decode(StudioRegistrationSchema, await apiClient.patch<UpdateRegistrationRequest>(`${registrationsPath(eventId)}/${encodeURIComponent(studioId)}`, body));
export const cancelStudioRegistration = (eventId: string, studioId: string, revision: number): Promise<void> =>
  apiClient.delete(`${registrationsPath(eventId)}/${encodeURIComponent(studioId)}?revision=${revision}`);
export const updateStudioRepresentative = async (studioId: string, representativeId: string, body: UpdateRepresentativeRequest): Promise<StudioRepresentative> =>
  decode(StudioRepresentativeSchema, await apiClient.patch<UpdateRepresentativeRequest>(
    `${studioPath(studioId)}/representatives/${encodeURIComponent(representativeId)}`, body,
  ));
export const updateStudioApproval = async (studioId: string, body: UpdateStudioApprovalInput) =>
  decode(StudioCommandReceiptSchema, await apiClient.patch(`${studioPath(studioId)}/approval`, body));
export const deleteStudio = async (studioId: string, body: z.input<typeof StudioCommandSchema>) =>
  decode(StudioCommandReceiptSchema, await apiClient.delete(studioPath(studioId), body));
