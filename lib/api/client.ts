export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "http://localhost:8080";

export class ApiError extends Error {
  status: number;
  errors: Record<string, string>;

  constructor(message: string, status: number, errors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/api/v1/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");

  const { credentials = "include", ...requestOptions } = options;

  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    headers,
    credentials,
  });

  if (
    response.status === 401 &&
    retry &&
    !path.includes("/api/v1/auth/refresh") &&
    !path.includes("/api/v1/auth/login") &&
    !path.includes("/api/v1/auth/register")
  ) {
    if (await tryRefresh()) {
      return apiFetch<T>(path, options, false);
    }
  }

  if (!response.ok) {
    let message = "Ocurrió un error inesperado.";
    let errors: Record<string, string> = {};
    try {
      const data = (await response.json()) as {
        detail?: string;
        message?: string;
        errors?: Record<string, string>;
      };
      message = data.detail ?? data.message ?? message;
      errors = data.errors ?? {};
    } catch {
      // ignore non-json errors
    }
    throw new ApiError(message, response.status, errors);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function jsonBody(value: unknown): BodyInit {
  return JSON.stringify(value);
}
