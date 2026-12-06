import { uploadsApi, type UploadScope } from "@/lib/api/uploads";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_BYTES: Record<UploadScope, number> = {
  PRODUCT_COVER: 10 * 1024 * 1024,
  CATEGORY_IMAGE: 10 * 1024 * 1024,
  BLOG_COVER: 10 * 1024 * 1024,
};

export async function uploadImage(file: File, scope: UploadScope) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error("Formato no permitido. Usa JPG, PNG, WebP o AVIF.");
  }
  if (file.size > MAX_BYTES[scope]) {
    throw new Error("La imagen supera el tamaño máximo permitido.");
  }

  const presign = await uploadsApi.presign(scope, file.type, file.size);
  const upload = await fetch(presign.uploadUrl, {
    method: "PUT",
    headers: presign.headers,
    body: file,
  });

  if (!upload.ok) {
    throw new Error("No pudimos subir la imagen a R2.");
  }

  const completed = await uploadsApi.complete(scope, presign.key);
  return completed.publicUrl;
}
