import { CmsIndexSchema, CmsDocumentSchema, CmsReceiptSchema, CmsPreviewSchema, CmsRevisionSchema, HomepageEditionSchema, WorkspaceEditionSchema, type SelectHomepageEdition, type SelectWorkspaceEdition } from "@dance/schemas";
import { apiClient, decode } from "./client";
export const contentApi = {
  homepageEdition: async () => decode(HomepageEditionSchema, await apiClient.get("/content/dance-express/homepage-edition", { cache: "no-store" })),
  selectHomepageEdition: async (body: SelectHomepageEdition) => decode(HomepageEditionSchema, await apiClient.patch("/content/dance-express/homepage-edition", body)),
  workspaceEdition: async () => decode(WorkspaceEditionSchema, await apiClient.get("/content/dance-express/workspace-edition", { cache: "no-store" })),
  selectWorkspaceEdition: async (body: SelectWorkspaceEdition) => decode(WorkspaceEditionSchema, await apiClient.patch("/content/dance-express/workspace-edition", body)),
  index: async () => decode(CmsIndexSchema, await apiClient.get("/content/documents", { cache: "no-store" })),
  detail: async (id: string) => decode(CmsDocumentSchema, await apiClient.get(`/content/documents/${id}`, { cache: "no-store" })),
  command: async (path: string, body: unknown) => decode(CmsReceiptSchema, await apiClient.post(`/content/${path}`, body)),
  receipt: async (id: string, operation: string) => decode(CmsReceiptSchema, await apiClient.get(`/content/documents/${id}/operations/${operation}`, { cache: "no-store" })),
  preview: async (id: string, revision: string, locale: string) => decode(CmsPreviewSchema, await apiClient.get(`/content/documents/${id}/preview?revisionId=${revision}&locale=${locale}`, { cache: "no-store" })),
  history: async (id: string, before?: number) => decode(CmsRevisionSchema.array(), await apiClient.get(`/content/documents/${id}/revisions${before ? `?before=${before}` : ""}`, { cache: "no-store" })),
  upload: async (id: string, file: File, operationId: string, version: number) => {
    const form = new FormData(); form.set("image", file);
    return decode(CmsReceiptSchema, await apiClient.upload(`/content/documents/${id}/assets`, form, { "X-Content-Operation": operationId, "X-Content-Version": String(version) }));
  },
};
