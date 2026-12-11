"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useSessionStore } from "@/lib/stores/session-store";

export function ProfileCompletionGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const status = useSessionStore((state) => state.status);
  const user = useSessionStore((state) => state.user);
  const incomplete =
    status === "authenticated" && user?.role === "CLIENTE" && !user.profileCompleted;

  useEffect(() => {
    if (incomplete && pathname !== "/completar-perfil") {
      router.replace("/completar-perfil");
    }
  }, [incomplete, pathname, router]);

  if (incomplete && pathname !== "/completar-perfil") {
    return null;
  }

  return <>{children}</>;
}
