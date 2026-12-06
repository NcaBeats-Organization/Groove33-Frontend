"use client";

import { useState } from "react";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { CoverArt } from "@/components/store/cover-art";
import { VinylModelViewer } from "@/components/store/vinyl-model-viewer";
import { formatCLP } from "@/lib/format";
import type { Condition, Product } from "@/lib/types";

const conditionDescriptions: Record<Condition, string> = {
  M: "Sin abrir, sellado de fábrica. Nunca reproducido.",
  NM: "Casi nuevo. Sin marcas audibles ni desgaste visible.",
  "VG+": "Uso ligero. Puede tener marcas mínimas que no afectan la escucha.",
  VG: "Marcas visibles y algo de ruido de superficie. Escucha con carácter.",
};

export function ProductDetailClient({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const discount = product.discountPercent ?? 0;
  const originalPrice = product.originalPrice ?? product.price;

  return (
    <div className="grid lg:grid-cols-[1.05fr_1fr]">
      <div className="border-b border-border p-6 md:p-8 lg:border-b-0 lg:border-r">
        <div className="mx-auto max-w-[560px]">
          {product.imageUrl ? (
            <VinylModelViewer
              key={product.id}
              coverUrl={product.imageUrl}
              title={product.title}
              artist={product.artist}
              sku={product.sku ?? product.id.toUpperCase()}
              tracks={product.tracklist ?? []}
              coverColor={product.coverColor}
              coverTextColor={product.coverTextColor}
            />
          ) : (
            <CoverArt product={product} shadow />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-7 p-6 md:p-8 lg:p-10">
        <div>
          <p className="mono-label text-muted-foreground">
            {product.id.replace("g33-", "G33-")} · {product.genre}
          </p>
          <h1 className="mt-3 text-[clamp(2.25rem,5vw,4.5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
            {product.title}
          </h1>
          <p className="mt-2 text-xl font-semibold">{product.artist}</p>
        </div>

        <div className="border-y border-border py-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-3xl font-extrabold tracking-[-0.04em]">
              {formatCLP(product.price)}
            </p>
            {discount > 0 ? (
              <>
                <p className="mono-label text-muted-foreground line-through">
                  {formatCLP(originalPrice)}
                </p>
                <span
                  className="border border-border bg-main px-2 py-0.5 text-xs font-extrabold"
                  aria-label={`${discount}% de descuento`}
                >
                  -{discount}%
                </span>
              </>
            ) : null}
          </div>
          <p className="mono-label mt-1 text-muted-foreground">
            IVA incluido · {product.stock} unidades disponibles
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {conditionDescriptions[product.condition]} La copia disponible está
            en estado{" "}
            <strong className="text-foreground">{product.condition}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper
            value={quantity}
            onChange={setQuantity}
            max={product.stock}
          />
          <AddToCartButton
            productSlug={product.slug}
            productTitle={product.title}
            stock={product.stock}
            quantity={quantity}
            label={`Añadir al carrito · ${formatCLP(product.price * quantity)}`}
            className="flex-1"
          />
        </div>

        <div className="grid gap-2 border-t border-border pt-5 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Envío</span>
            <span className="font-semibold">2–4 días hábiles a todo Chile</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Embalaje</span>
            <span className="font-semibold">Caja rígida protegida</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Retiro</span>
            <span className="font-semibold">Martes a sábado, 11:00–19:00</span>
          </div>
        </div>
      </div>
    </div>
  );
}
