const FALLBACK_API_URL = "http://localhost:8080";

export function resolveApiUrl(
  raw: string | undefined,
  nodeEnv: string | undefined,
): string {
  const value = raw?.trim().replace(/\/+$/, "");

  if (!value) {
    if (nodeEnv === "production") {
      throw new Error(
        "NEXT_PUBLIC_API_URL es obligatoria en producción. Configura la URL pública del backend.",
      );
    }
    return FALLBACK_API_URL;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("NEXT_PUBLIC_API_URL debe ser una URL absoluta válida.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_API_URL debe usar http o https.");
  }

  if (
    nodeEnv === "production" &&
    (url.hostname === "localhost" || url.hostname === "127.0.0.1")
  ) {
    throw new Error(
      "NEXT_PUBLIC_API_URL no puede apuntar a localhost en producción.",
    );
  }

  return value;
}

export const API_URL = resolveApiUrl(
  process.env.NEXT_PUBLIC_API_URL,
  process.env.NODE_ENV,
);
