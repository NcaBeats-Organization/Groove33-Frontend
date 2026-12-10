"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useAuthGateStore } from "@/lib/stores/auth-gate-store";
import { useCartStore } from "@/lib/stores/cart-store";
import { useSessionStore } from "@/lib/stores/session-store";
import { useToastStore } from "@/lib/stores/toast-store";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  productSlug: string;
  productTitle: string;
  stock?: number;
  label?: string;
  className?: string;
  quantity?: number;
}

export function AddToCartButton({
  productSlug,
  productTitle,
  stock,
  label = "Añadir +",
  className,
  quantity = 1,
}: AddToCartButtonProps) {
  const user = useSessionStore((state) => state.user);
  const sessionStatus = useSessionStore((state) => state.status);
  const addItem = useCartStore((state) => state.addItem);
  const inCart = useCartStore(
    (state) =>
      state.items.find((item) => item.slug === productSlug)?.quantity ?? 0,
  );
  const openGate = useAuthGateStore((state) => state.openGate);
  const toast = useToastStore((state) => state.push);
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const soldOut = stock !== undefined && stock <= 0;
  const maxed = !soldOut && stock !== undefined && inCart >= stock;

  useEffect(() => {
    return () => {
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, []);

  async function handleClick() {
    if (soldOut || sessionStatus === "loading" || busy) return;
    if (!user) {
      openGate({
        slug: productSlug,
        title: productTitle,
        returnTo: `${window.location.pathname}${window.location.search}`,
      });
      return;
    }
    if (user.role !== "CLIENTE") return;
    setBusy(true);
    try {
      await addItem(productSlug, quantity);
      setAdded(true);
      toast({
        title: "Agregado al carrito",
        message: `${productTitle} ya está en tu carrito.`,
        href: "/carrito",
        linkLabel: "Ver carrito",
      });
      if (timeout.current) clearTimeout(timeout.current);
      timeout.current = setTimeout(() => setAdded(false), 1800);
    } catch {
      toast({
        title: "No se pudo agregar",
        message: "No pudimos agregar el disco. Intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="noShadow"
      onClick={handleClick}
      disabled={soldOut || maxed || busy}
      className={cn(
        "h-auto border border-border bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:bg-[#2a2a2a] disabled:bg-[#8a857b] disabled:text-[#efeae0]",
        className,
      )}
    >
      {soldOut
        ? "Agotado"
        : maxed
          ? "Máximo"
          : busy
            ? "Agregando…"
            : added
              ? "Añadido ✓"
              : label}
    </Button>
  );
}
