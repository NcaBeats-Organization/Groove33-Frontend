"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useSessionStore } from "@/lib/stores/session-store";

export function CompleteProfileExit() {
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleExit() {
    setLoading(true);
    await signOut();
    router.replace("/");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Volver y cerrar sesión"
        title="Volver y cerrar sesión"
        className="grid size-9 shrink-0 place-items-center border-2 border-border bg-background hover:bg-main"
      >
        <ChevronLeft className="size-5" />
      </button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="¿Salir sin completar tu perfil?"
        description="Se cerrará tu sesión y tendrás que iniciar sesión nuevamente para completar los datos."
        confirmLabel="Salir y cerrar sesión"
        cancelLabel="Seguir completando"
        loading={loading}
        onConfirm={() => void handleExit()}
      />
    </>
  );
}
