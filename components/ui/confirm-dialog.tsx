"use client";

import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancelar",
  loading = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!loading) onOpenChange(next);
      }}
    >
      <DialogContent showCloseButton={!loading}>
        <div className="flex items-start gap-3 pr-12">
          <span className="grid size-10 shrink-0 place-items-center border-2 border-border bg-main">
            <AlertTriangle className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="mono-label text-muted-foreground">Confirmar acción</p>
            <DialogTitle className="mt-2 text-2xl font-extrabold leading-tight tracking-[-0.04em]">
              {title}
            </DialogTitle>
          </div>
        </div>

        <DialogDescription className="mt-5 text-sm leading-relaxed text-muted-foreground">
          {description}
        </DialogDescription>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button
            type="button"
            variant="noShadow"
            disabled={loading}
            onClick={onConfirm}
            className="h-auto w-full bg-main px-5 py-3 text-sm font-bold sm:w-auto"
          >
            {loading ? "Procesando…" : confirmLabel}
          </Button>
          <Button
            type="button"
            variant="noShadow"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            className="h-auto w-full bg-background px-5 py-3 text-sm font-bold sm:w-auto"
          >
            {cancelLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
