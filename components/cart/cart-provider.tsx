"use client";

import { useEffect } from "react";

import { useCartStore } from "@/lib/stores/cart-store";
import { useSessionStore } from "@/lib/stores/session-store";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const status = useSessionStore((state) => state.status);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const reset = useCartStore((state) => state.reset);

  useEffect(() => {
    if (status === "authenticated") {
      void fetchCart();
    } else if (status === "anonymous") {
      reset();
    }
  }, [status, fetchCart, reset]);

  return <>{children}</>;
}
