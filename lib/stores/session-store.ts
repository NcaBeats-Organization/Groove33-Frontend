import { create } from "zustand";

import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import type { ApiUser } from "@/lib/api/types";
import type { SessionUser } from "@/lib/types";

export type SessionStatus = "loading" | "authenticated" | "anonymous";

interface SessionStore {
  user: SessionUser | null;
  status: SessionStatus;
  refresh: () => Promise<void>;
  setUser: (user: SessionUser | null) => void;
  signOut: () => Promise<void>;
}

export function mapUser(user: ApiUser): SessionUser {
  return {
    sub: String(user.id),
    id: user.id,
    name: user.name,
    email: user.email,
    firstName: user.firstName ?? undefined,
    lastName: user.lastName ?? undefined,
    run: user.run ?? undefined,
    picture: user.picture ?? undefined,
    birthDate: user.birthDate ?? undefined,
    provider: user.authProvider === "GOOGLE" ? "google" : "email",
    role: user.role,
    profileCompleted: user.profileCompleted,
    createdAt: user.createdAt,
  };
}

export const useSessionStore = create<SessionStore>((set) => ({
  user: null,
  status: "loading",
  refresh: async () => {
    try {
      const session = await authApi.session();
      if (session.authenticated && session.user) {
        set({ user: mapUser(session.user), status: "authenticated" });
        return;
      }

      if (session.canRefresh) {
        try {
          const result = await authApi.refresh();
          set({ user: mapUser(result.user), status: "authenticated" });
          return;
        } catch {
          // Refresh token inválido o expirado: seguimos como anónimo.
        }
      }

      set({ user: null, status: "anonymous" });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        try {
          const user = await authApi.me();
          set({ user: mapUser(user), status: "authenticated" });
          return;
        } catch {
          // Backend anterior sin /auth/session: seguimos como anónimo.
        }
      }
      set({ user: null, status: "anonymous" });
    }
  },
  setUser: (user) => set({ user, status: user ? "authenticated" : "anonymous" }),
  signOut: async () => {
    try {
      await authApi.logout();
    } finally {
      set({ user: null, status: "anonymous" });
    }
  },
}));
