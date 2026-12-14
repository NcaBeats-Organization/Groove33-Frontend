"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { AccountContent } from "@/components/account/account-content";
import { SignedOutScreen } from "@/components/account/signed-out-screen";
import { AccountSkeleton } from "@/components/ui/skeletons";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";
import { useSessionStore } from "@/lib/stores/session-store";

export function AccountScreen() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const status = useSessionStore((state) => state.status);
  const showSkeleton = useDelayedLoading(status === "loading");

  useEffect(() => {
    if (status === "authenticated" && user?.role === "ADMIN") {
      router.replace("/admin");
    }
  }, [status, user, router]);

  if (status === "authenticated" && user?.role === "ADMIN") {
    return null;
  }

  if (status === "loading") {
    return showSkeleton ? <AccountSkeleton /> : null;
  }

  if (!user) return <SignedOutScreen />;

  return <AccountContent key={user.id} user={user} />;
}
