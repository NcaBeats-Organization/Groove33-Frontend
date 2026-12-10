"use client";

import { useEffect, useRef } from "react";

import {
  clearPendingAdd,
  readPendingAdd,
} from "@/lib/stores/auth-gate-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useSessionStore } from "@/lib/stores/session-store";
import { useToastStore } from "@/lib/stores/toast-store";

export function PendingCartAdd() {
  const status = useSessionStore((state) => state.status);
  const user = useSessionStore((state) => state.user);
  const push = useToastStore((state) => state.push);
  const processing = useRef(false);

  useEffect(() => {
    if (
      status !== "authenticated" ||
      !user ||
      !user.profileCompleted ||
      processing.current
    ) {
      return;
    }
    const pending = readPendingAdd();
    if (!pending) return;
    if (user.role !== "CLIENTE") {
      clearPendingAdd();
      return;
    }
    processing.current = true;
    clearPendingAdd();
    void useCartStore
      .getState()
      .addItem(pending.slug, 1)
      .then(() =>
        push({
          title: "Agregado al carrito",
          message: `${pending.title} ya está en tu carrito.`,
          href: "/carrito",
          linkLabel: "Ver carrito",
        }),
      )
      .catch(() =>
        push({
          title: "No se pudo agregar",
          message: "No pudimos agregar el disco. Intenta nuevamente.",
          variant: "destructive",
        }),
      )
      .finally(() => {
        processing.current = false;
      });
  }, [status, user, push]);

  return null;
}
