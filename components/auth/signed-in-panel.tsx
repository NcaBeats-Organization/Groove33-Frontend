"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { UserAvatar } from "@/components/auth/user-avatar";
import { useSessionStore } from "@/lib/stores/session-store";
import type { SessionUser } from "@/lib/types";

export function SignedInPanel({ user }: { user: SessionUser }) {
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);
  const [busy, setBusy] = useState(false);
  const firstName = user.name.split(/\s+/)[0];
  const providerLabel =
    user.provider === "email" ? "Sesión con email" : "Sesión con Google";
  const isStaff = user.role === "ADMIN" || user.role === "VENDEDOR";

  useEffect(() => {
    if (user.role === "ADMIN") {
      router.replace("/admin");
    } else if (user.role === "VENDEDOR") {
      router.replace("/vendedor");
    }
  }, [router, user.role]);

  async function handleSignOut() {
    setBusy(true);
    await signOut();
    setBusy(false);
  }

  if (isStaff) {
    return (
      <div className="flex flex-col gap-3 border border-border bg-secondary-background p-6">
        <p className="mono-label text-muted-foreground">{providerLabel}</p>
        <p className="text-sm text-muted-foreground">Entrando al panel…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 border border-border bg-secondary-background p-6">
      <p className="mono-label text-muted-foreground">{providerLabel}</p>
      <h2 className="text-3xl font-extrabold leading-none tracking-[-0.04em]">
        Hola, {firstName}.
      </h2>

      <div className="flex items-center gap-3 border border-border bg-background p-3">
        <UserAvatar user={user} size={44} />
        <div className="min-w-0">
          <p className="truncate font-bold">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <p className="leading-relaxed text-muted-foreground">
        Tu cuenta está lista. Revisa tus pedidos, tu lista de deseos y tus datos
        desde tu página de perfil.
      </p>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/mi-cuenta"
          className="border border-border bg-main px-4 py-3 text-sm font-bold"
        >
          Mi cuenta
        </Link>
        <Link
          href="/catalogo"
          className="border border-border bg-background px-4 py-3 text-sm font-bold"
        >
          Explorar discos
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className="border border-border bg-background px-4 py-3 text-sm font-bold disabled:opacity-60"
        >
          {busy ? "Cerrando…" : "Cerrar sesión"}
        </button>
      </div>
    </div>
  );
}
