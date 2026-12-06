import { create } from "zustand";

export const PENDING_ADD_KEY = "g33_pending_add";

interface PendingAdd {
  slug: string;
  title: string;
  returnTo: string;
}

interface AuthGateStore {
  open: boolean;
  pending: PendingAdd | null;
  openGate: (pending: PendingAdd) => void;
  dismissGate: () => void;
  cancelPending: () => void;
}

export function readPendingAdd(): PendingAdd | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PENDING_ADD_KEY);
    return raw ? (JSON.parse(raw) as PendingAdd) : null;
  } catch {
    return null;
  }
}

export function clearPendingAdd() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(PENDING_ADD_KEY);
  }
}

export const useAuthGateStore = create<AuthGateStore>((set) => ({
  open: false,
  pending: null,
  openGate: (pending) => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(PENDING_ADD_KEY, JSON.stringify(pending));
    }
    set({ open: true, pending });
  },
  dismissGate: () => set({ open: false, pending: null }),
  cancelPending: () => {
    clearPendingAdd();
    set({ open: false, pending: null });
  },
}));
