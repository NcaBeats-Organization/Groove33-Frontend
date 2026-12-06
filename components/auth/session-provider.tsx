"use client";

import { useEffect } from "react";

import { useSessionStore } from "@/lib/stores/session-store";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const refresh = useSessionStore((state) => state.refresh);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return <>{children}</>;
}
