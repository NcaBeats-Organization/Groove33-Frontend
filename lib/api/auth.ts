import { apiFetch, jsonBody } from "@/lib/api/client";
import { resolveApiUrl } from "@/lib/api/config";
import type { ApiUser } from "@/lib/api/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SessionResponse {
  authenticated: boolean;
  canRefresh: boolean;
  user: ApiUser | null;
}

export interface RegisterPayload {
  email: string;
  password: string;
  run: string;
  firstName: string;
  lastName: string;
  phone?: string;
  birthDate?: string;
  regionId: number;
  comunaId: number;
  address: string;
}

export interface CompleteProfilePayload {
  run: string;
  firstName: string;
  lastName: string;
  phone?: string;
  birthDate?: string;
  regionId: number;
  comunaId: number;
  address: string;
}

export interface UpdateCredentialsPayload {
  email: string;
  currentPassword: string;
  newPassword?: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiFetch<{ user: ApiUser }>("/api/v1/auth/login", {
      method: "POST",
      body: jsonBody(payload),
    }),
  register: (payload: RegisterPayload) =>
    apiFetch<{ user: ApiUser }>("/api/v1/auth/register", {
      method: "POST",
      body: jsonBody(payload),
    }),
  session: () => apiFetch<SessionResponse>("/api/v1/auth/session"),
  refresh: () =>
    apiFetch<{ user: ApiUser }>("/api/v1/auth/refresh", { method: "POST" }),
  me: () => apiFetch<ApiUser>("/api/v1/auth/me"),
  completeProfile: (payload: CompleteProfilePayload) =>
    apiFetch<ApiUser>("/api/v1/auth/profile", {
      method: "PUT",
      body: jsonBody(payload),
    }),
  updateCredentials: (payload: UpdateCredentialsPayload) =>
    apiFetch<ApiUser>("/api/v1/auth/credentials", {
      method: "PUT",
      body: jsonBody(payload),
    }),
  logout: () =>
    apiFetch<void>("/api/v1/auth/logout", {
      method: "POST",
    }),
  deleteAccount: () =>
    apiFetch<void>("/api/v1/auth/account", {
      method: "DELETE",
    }),
};

export function googleOAuthUrl() {
  const apiUrl = resolveApiUrl(
    process.env.NEXT_PUBLIC_API_URL,
    process.env.NODE_ENV,
  );
  return `${apiUrl}/oauth2/authorization/google`;
}
