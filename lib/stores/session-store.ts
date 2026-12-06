import { create } from "zustand";

import { authApi } from "@/lib/api/auth";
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
    provider: user.authProvider === "GOOGLE" ? "google" : "email",
    role: user.role,
    profileCompleted: user.profileCompleted,
    newsletterOptIn: user.newsletterOptIn,
    priceAlertsOptIn: user.priceAlertsOptIn,
    walletBalance: user.walletBalance,
    createdAt: user.createdAt,
  };
}

export const useSessionStore = create<SessionStore>((set) => ({
  user: null,
  status: "loading",
  refresh: async () => {
    try {
      const user = await authApi.me();
      set({ user: mapUser(user), status: "authenticated" });
    } catch {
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
