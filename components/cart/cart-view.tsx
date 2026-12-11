"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { buttonVariants } from "@/components/ui/button";
import { CartSkeleton } from "@/components/ui/skeletons";
import { formatCLP } from "@/lib/format";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";
import { useShippingQuote } from "@/lib/hooks/use-shipping-quote";
import { conditionLabel } from "@/lib/product-condition";
import {
  selectSubtotal,
  selectTotalItems,
  useCartStore,
} from "@/lib/stores/cart-store";
import { useSessionStore } from "@/lib/stores/session-store";
import { cn } from "@/lib/utils";

export function CartView() {
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const totalItems = useCartStore(selectTotalItems);
  const subtotal = useCartStore(selectSubtotal);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const status = useSessionStore((state) => state.status);
  const showSkeleton = useDelayedLoading(!hydrated || status === "loading");

  const quote = useShippingQuote(subtotal);
  const shipping = quote?.cost ?? null;
  const total = subtotal + (quote?.cost ?? 0);
  const missingForFree = quote?.missingForFree ?? null;

  if (status === "anonymous") {
    return (
      <div className="flex flex-col items-center gap-5 px-6 py-24 text-center">
        <p className="mono-label text-muted-foreground">Mi carrito</p>
        <h2 className="text-4xl font-extrabold tracking-[-0.05em]">
          Inicia sesión para guardar tus discos.
        </h2>
        <p className="max-w-md text-muted-foreground">
          El carrito está ligado a tu cuenta para que puedas continuar desde
          cualquier dispositivo.
        </p>
        <Link
          href="/ingresar?next=/carrito"
          className="border border-border bg-main px-6 py-3.5 text-sm font-bold shadow-[4px_4px_0_#111]"
        >
          Ingresar
        </Link>
      </div>
    );
  }

  if (!hydrated || status === "loading") {
    return showSkeleton ? <CartSkeleton /> : null;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 px-6 py-24 text-center">
        <p className="mono-label text-muted-foreground">Carrito vacío</p>
        <h2 className="text-4xl font-extrabold tracking-[-0.05em]">
          Todavía no hay discos girando.
        </h2>
        <p className="max-w-md text-muted-foreground">
          Recorre la bodega, elige tus copias y vuelve cuando quieras.
        </p>
        <Link
          href="/catalogo"
          className={cn(
            buttonVariants({ variant: "noShadow" }),
            "h-auto border border-border bg-main px-6 py-3.5 font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
          )}
        >
          Ir al catálogo
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_380px]">
      <div className="min-w-0 border-b border-border lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-4 md:px-8">
          <p className="mono-label text-muted-foreground">
            {totalItems} {totalItems === 1 ? "unidad" : "unidades"} en{" "}
            {items.length} {items.length === 1 ? "disco" : "discos"}
          </p>
          <Link
            href="/catalogo"
            className="text-sm font-semibold underline underline-offset-4 hover:text-main"
          >
            Seguir comprando
          </Link>
        </div>

        {items.map((item) => (
          <div
            key={item.productId}
            className="flex flex-col gap-4 border-b border-border px-6 py-5 last:border-b-0 sm:flex-row sm:items-center md:px-8"
          >
            <Link
              href={`/discos/${item.slug}`}
              className="relative aspect-square w-24 shrink-0 overflow-hidden border border-border sm:w-28"
            >
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={`Portada de ${item.title} de ${item.artist}`}
                  fill
                  sizes="(max-width: 640px) 96px, 112px"
                  className="object-cover"
                />
              ) : (
                <div
                  className="flex h-full flex-col justify-between p-2.5"
                  style={{
                    backgroundColor: item.coverColor,
                    color: item.coverTextColor,
                  }}
                >
                  <span className="mono-label text-[0.65rem] opacity-70">
                    Groove33
                  </span>
                  <span className="line-clamp-3 text-sm font-extrabold leading-[0.95]">
                    {item.title}
                  </span>
                  <span className="mono-label truncate text-[0.6rem] opacity-70">
                    {item.artist}
                  </span>
                </div>
              )}
            </Link>

            <div className="min-w-0 flex-1">
              <Link
                href={`/discos/${item.slug}`}
                className="text-xl font-extrabold leading-tight tracking-[-0.03em] hover:underline"
              >
                {item.artist} — {item.title}
              </Link>
              <p className="mono-label mt-1 text-muted-foreground">
                Estado {item.condition} — {conditionLabel(item.condition)} · Stock{" "}
                {item.stock}
              </p>
              <p className="mono-label mt-1 text-muted-foreground">
                Vendido por {item.sellerName ?? "Groove33"}
              </p>
              <button
                type="button"
                onClick={() => removeItem(item.productId)}
                className="mt-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Quitar
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <div className="text-right">
                <p className="text-lg font-bold">{formatCLP(item.subtotal)}</p>
                <p className="mono-label text-muted-foreground">
                  {formatCLP(item.finalPrice)} c/u
                </p>
              </div>
              <QuantityStepper
                value={item.quantity}
                max={item.stock}
                size="sm"
                onChange={(quantity) => updateQuantity(item.productId, quantity)}
              />
            </div>
          </div>
        ))}
      </div>

      <aside className="p-6 md:p-8">
        <div className="sticky top-28 flex flex-col gap-5 border border-border bg-secondary-background p-5">
          <div>
            <p className="mono-label text-muted-foreground">Resumen</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.04em]">
              Tu pedido
            </h2>
          </div>

          <div className="grid gap-2 border-y border-border py-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span>
                Subtotal ({totalItems} {totalItems === 1 ? "unidad" : "unidades"})
              </span>
              <span className="font-semibold">{formatCLP(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span>Envío</span>
              <span className="font-semibold">
                {shipping === null ? "Calculando…" : shipping === 0 ? "Gratis" : formatCLP(shipping)}
              </span>
            </div>
          </div>

          {missingForFree === null ? (
            <p className="border border-border bg-background p-3 text-xs leading-relaxed">
              Calculando envío…
            </p>
          ) : missingForFree > 0 ? (
            <p className="border border-border bg-background p-3 text-xs leading-relaxed">
              Te faltan <strong>{formatCLP(missingForFree)}</strong> para envío gratis.
            </p>
          ) : (
            <p className="border border-border bg-main p-3 text-xs font-semibold">
              Envío gratis en este pedido.
            </p>
          )}

          <div className="flex items-end justify-between gap-4">
            <span className="mono-label text-muted-foreground">Total</span>
            <span className="text-2xl font-extrabold tracking-[-0.04em]">
              {formatCLP(total)}
            </span>
          </div>

          <Link
            href="/pago"
            className={cn(
              buttonVariants({ variant: "noShadow" }),
              "h-auto justify-center border border-border bg-main px-4 py-3.5 font-bold text-main-foreground shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none",
            )}
          >
            Ir al pago
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Cada disco tiene stock limitado. El carrito está guardado en tu cuenta.
          </p>
        </div>
      </aside>
    </div>
  );
}
