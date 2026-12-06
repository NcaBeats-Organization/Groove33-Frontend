"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useSessionStore } from "@/lib/stores/session-store";

export function StoreAccessGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const status = useSessionStore((state) => state.status);
  const user = useSessionStore((state) => state.user);
  const isStaff = user?.role === "ADMIN" || user?.role === "VENDEDOR";

  useEffect(() => {
    if (status !== "authenticated" || !user) return;
    if (user.role === "ADMIN") {
      router.replace("/admin");
    } else if (user.role === "VENDEDOR") {
      router.replace("/vendedor");
    }
  }, [router, status, user]);

  if (isStaff) {
    return (
      <div className="grid min-h-svh place-items-center bg-background text-foreground">
        <p className="mono-label text-muted-foreground">Redirigiendo al panel…</p>
      </div>
    );
  }

  return <>{children}</>;
}
