"use client";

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
        <div className="pr-12">
          <DialogTitle className="text-2xl font-extrabold leading-tight tracking-[-0.04em]">
            {title}
          </DialogTitle>
        </div>

        <DialogDescription className="mt-4 text-sm leading-relaxed text-muted-foreground">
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
