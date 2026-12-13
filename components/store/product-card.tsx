import Link from "next/link";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { CoverArt } from "@/components/store/cover-art";
import { Card } from "@/components/ui/card";
import { formatCLP } from "@/lib/format";
import { conditionLabel } from "@/lib/product-condition";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const discount = product.discountPercent ?? 0;
  const originalPrice = product.originalPrice ?? product.price;

  return (
    <Card
      className={cn(
        "group gap-0 overflow-hidden rounded-none border border-border bg-background py-0 shadow-none transition-transform hover:-translate-y-1",
        className,
      )}
    >
      <Link
        href={`/discos/${product.slug}`}
        className="block border-b border-border"
        aria-label={`Ver ${product.title} de ${product.artist}`}
      >
        <CoverArt product={product} />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <span className="mono-label text-muted-foreground">{product.id}</span>
          <span className="mono-label text-muted-foreground">
            {product.condition} · {conditionLabel(product.condition)}
          </span>
        </div>
        <div className="flex-1">
          <Link href={`/discos/${product.slug}`}>
            <h3 className="text-[clamp(1.35rem,2.4vw,2.15rem)] font-extrabold leading-[0.9] tracking-[-0.04em] group-hover:underline">
              {product.title}
            </h3>
          </Link>
          <p className="mono-label mt-2 text-muted-foreground">
            {product.artist} · {product.rpm} · {product.weight}
          </p>
        </div>
        <div className="flex items-end justify-between gap-3 border-t border-border pt-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <p className="text-sm font-bold">{formatCLP(product.price)}</p>
              {discount > 0 ? (
                <p className="mono-label text-muted-foreground line-through">
                  {formatCLP(originalPrice)}
                </p>
              ) : null}
            </div>
            <p className="mono-label text-muted-foreground">
              Stock: {product.stock > 0 ? product.stock : "Agotado"}
            </p>
          </div>
          <div className="flex shrink-0 items-stretch gap-2">
            {discount > 0 ? (
              <span
                className="flex items-center border-2 border-border bg-main px-2 text-xs font-semibold"
                aria-label={`${discount}% de descuento`}
              >
                -{discount}%
              </span>
            ) : null}
            <AddToCartButton
              productSlug={product.slug}
              productTitle={product.title}
              stock={product.stock}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}

export function ProductGrid({
  products,
  className,
}: {
  products: Product[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} className="border-0" />
      ))}
    </div>
  );
}
