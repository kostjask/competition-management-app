import { z } from "zod";
import { IdSchema, EmailSchema } from "./common.schema.js";

export const StudioIdParamsSchema = z.object({ studioId: IdSchema });
export const StudioIdRepIdParamsSchema = StudioIdParamsSchema.extend({ representativeId: IdSchema });
const text = z.string().trim().min(1);
const invoice = z.record(z.string(), z.json());
export const CreateStudioBodySchema = z.strictObject({
  name: text, country: text.optional(), city: text.optional(), directorName: text.optional(),
  directorPhone: text.optional(), invoiceDetails: invoice.optional(),
  representativeName: text.optional(), representativeEmail: EmailSchema.optional(),
});
export const StudioCommandSchema = z.strictObject({ operationId: z.uuid().toLowerCase(), expectedRevision: z.int().positive() });
const StudioProfileFieldsSchema = z.strictObject({
  name: text.optional(), country: text.nullable().optional(), city: text.nullable().optional(),
  directorName: text.nullable().optional(), directorPhone: text.nullable().optional(),
  invoiceDetails: invoice.nullable().optional(),
});
export const StudioProfileFieldSchema = StudioProfileFieldsSchema.keyof();
export const UpdateStudioBodySchema = StudioCommandSchema.extend(StudioProfileFieldsSchema.shape)
  .refine(({ operationId: _operationId, expectedRevision: _expectedRevision, ...fields }) => Object.values(fields).some(value => value !== undefined),
    { message: "At least one studio field is required", params: { reason: "nonemptyPatch" } });
export const UpdateRegistrationBodySchema = z.object({
  revision: z.int().positive(),
  studioRevision: z.int().positive(),
  reason: z.enum(["CONTACT_ORGANIZER", "INCOMPLETE_DETAILS", "INELIGIBLE", "CAPACITY"]).nullable().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]), canEditDuringReview: z.boolean().optional(),
});
export const StudioApprovalStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]);
export const ReviewReasonSchema = z.enum(["CONTACT_ORGANIZER", "INCOMPLETE_DETAILS", "INELIGIBLE", "CAPACITY"]);
export const UpdateStudioApprovalBodySchema = StudioCommandSchema.extend({ status: StudioApprovalStatusSchema, reason: ReviewReasonSchema.nullable().optional() })
  .refine(body => body.status !== "REJECTED" || !!body.reason, { path: ["reason"], message: "A rejection reason is required" });
export const StudioCommandReceiptSchema = z.strictObject({
  operationId: z.uuid(), studioId: IdSchema, action: z.enum(["UPDATE_PROFILE", "SET_APPROVAL", "ARCHIVE"]),
  revision: z.int().positive(), archived: z.boolean(),
});
export const UpdateRepresentativeBodySchema = z.strictObject({ name: text.optional(), email: EmailSchema.optional() })
  .refine(body => Object.values(body).some(value => value !== undefined), { message: "At least one representative field is required", params: { reason: "nonemptyPatch" } });
export const StudioRepresentativeSchema = z.strictObject({
  id: IdSchema, studioId: IdSchema, userId: IdSchema, name: z.string(), email: z.string(),
  active: z.boolean(), createdAt: z.iso.datetime(),
});
export const StudioEventMembershipSchema = z.strictObject({
  id: IdSchema, studioId: IdSchema, eventId: IdSchema,
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "LOCKED", "CANCELLED"]),
  revision: z.int().positive(), decisionReason: z.enum(["CONTACT_ORGANIZER", "INCOMPLETE_DETAILS", "INELIGIBLE", "CAPACITY"]).nullable(),
  canEditDuringReview: z.boolean(), createdAt: z.iso.datetime(), updatedAt: z.iso.datetime(),
});
export const StudioSchema = z.strictObject({
  id: IdSchema, eventId: IdSchema, revision: z.int().positive(), name: z.string(), approvalStatus: StudioApprovalStatusSchema,
  approvalReason: ReviewReasonSchema.nullable().default(null),
  country: z.string().nullable(), city: z.string().nullable(), directorName: z.string().nullable(),
  directorPhone: z.string().nullable(), invoiceDetails: z.json().nullable(), logoUrl: z.string().nullable(),
  registrations: z.array(StudioEventMembershipSchema), representatives: z.array(StudioRepresentativeSchema),
});
export const StudiosSchema = z.array(StudioSchema);
export type Studio = z.infer<typeof StudioSchema>;
export type StudioRepresentative = z.infer<typeof StudioRepresentativeSchema>;
export type CreateStudioInput = z.input<typeof CreateStudioBodySchema>;
export type UpdateStudioInput = z.input<typeof UpdateStudioBodySchema>;
export type UpdateRepresentativeInput = z.input<typeof UpdateRepresentativeBodySchema>;
export type UpdateRegistrationInput = z.input<typeof UpdateRegistrationBodySchema>;
export type UpdateStudioApprovalInput = z.input<typeof UpdateStudioApprovalBodySchema>;
