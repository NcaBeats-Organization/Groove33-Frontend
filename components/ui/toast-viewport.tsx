"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2Icon,
  CircleAlertIcon,
  XIcon,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { useToastStore } from "@/lib/stores/toast-store";
import { cn } from "@/lib/utils";

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div
      className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-end gap-3 sm:left-auto sm:right-4 sm:w-[28rem]"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const destructive = toast.variant === "destructive";

        return (
          <Alert
            key={toast.id}
            variant={destructive ? "destructive" : "default"}
            className={cn(
              "pointer-events-auto w-full max-w-md pr-10",
              toast.leaving
                ? "animate-out fade-out slide-out-to-right-2 duration-200 fill-mode-forwards"
                : "animate-in fade-in slide-in-from-right-2 duration-200",
            )}
          >
            {destructive ? <CircleAlertIcon /> : <CheckCircle2Icon />}
            {toast.title ? <AlertTitle>{toast.title}</AlertTitle> : null}
            <AlertDescription>
              <p>{toast.message}</p>
              {toast.href ? (
                <Link
                  href={toast.href}
                  className="inline-flex items-center gap-1 font-heading font-bold underline underline-offset-4"
                >
                  {toast.linkLabel ?? "Ver más"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ) : null}
            </AlertDescription>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Cerrar alerta"
              className="absolute right-2 top-2 border border-transparent p-1 transition-colors hover:border-current"
            >
              <XIcon className="size-4" />
            </button>
          </Alert>
        );
      })}
    </div>
  );
}
