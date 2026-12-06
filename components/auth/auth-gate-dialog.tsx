"use client";

import Link from "next/link";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuthGateStore } from "@/lib/stores/auth-gate-store";

export function AuthGateDialog() {
  const open = useAuthGateStore((state) => state.open);
  const pending = useAuthGateStore((state) => state.pending);
  const dismissGate = useAuthGateStore((state) => state.dismissGate);
  const cancelPending = useAuthGateStore((state) => state.cancelPending);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && dismissGate()}>
      <DialogContent>
        <p className="mono-label text-muted-foreground">Acceso requerido</p>
        <DialogTitle className="mt-2 text-3xl font-extrabold leading-none tracking-[-0.05em]">
          Guarda este disco.
        </DialogTitle>
        <DialogDescription className="mt-3 leading-relaxed text-muted-foreground">
          Para agregar {pending?.title ? <strong className="text-foreground">{pending.title}</strong> : "un disco"} al carrito necesitas iniciar sesión.
          Tu selección quedará guardada y se agregará automáticamente al volver.
        </DialogDescription>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/ingresar?next=${encodeURIComponent(pending?.returnTo ?? "/catalogo")}`}
            onNavigate={dismissGate}
            className="border border-border bg-main px-5 py-3 text-sm font-bold shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
          >
            Ingresar
          </Link>
          <button
            type="button"
            onClick={cancelPending}
            className="border border-border bg-background px-5 py-3 text-sm font-bold hover:bg-secondary-background"
          >
            Seguir mirando
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
