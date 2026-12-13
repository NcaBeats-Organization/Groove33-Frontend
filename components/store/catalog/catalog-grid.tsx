"use client";

import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/types";

export function CatalogGrid({
  products,
  onClearFilters,
}: {
  products: Product[];
  onClearFilters: () => void;
}) {
  if (products.length > 0) {
    return (
      <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            className="border-0"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
      <p className="text-2xl font-extrabold tracking-[-0.04em]">
        No encontramos discos con esos filtros.
      </p>
      <p className="text-muted-foreground">Prueba quitando algún filtro.</p>
      <Button
        type="button"
        variant="default"
        className="h-auto px-5 py-3 font-bold"
        onClick={onClearFilters}
      >
        Limpiar filtros
      </Button>
    </div>
  );
}
