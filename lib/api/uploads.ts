import { apiFetch, jsonBody } from "@/lib/api/client";

export type UploadScope = "PRODUCT_COVER" | "CATEGORY_IMAGE" | "BLOG_COVER";

export interface PresignUpload {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  expiresAt: string;
  headers: Record<string, string>;
}

export interface CompletedUpload {
  key: string;
  publicUrl: string;
}

export const uploadsApi = {
  presign: (scope: UploadScope, contentType: string, size: number) =>
    apiFetch<PresignUpload>("/api/v1/uploads/presign", {
      method: "POST",
      body: jsonBody({ scope, contentType, size }),
    }),
  complete: (scope: UploadScope, key: string) =>
    apiFetch<CompletedUpload>("/api/v1/uploads/complete", {
      method: "POST",
      body: jsonBody({ scope, key }),
    }),
};
