import Image from "next/image";

import { formatCLP } from "@/lib/format";
import { conditionLabel } from "@/lib/product-condition";
import type { Order, OrderItem } from "@/lib/api/types";

function ItemCover({ item }: { item: OrderItem }) {
  if (item.imageUrl) {
    return (
      <div className="relative aspect-square w-[72px] overflow-hidden border border-border bg-secondary-background">
        <Image
          src={item.imageUrl}
          alt={`Portada de ${item.title}`}
          fill
          sizes="72px"
          className="object-cover"
        />
      </div>
    );
  }
  return (
    <div className="grid aspect-square w-[72px] place-items-center border border-border bg-secondary-background p-2 text-center text-[10px] font-extrabold">
      {item.sku}
    </div>
  );
}

export function OrderSummary({ order }: { order: Order }) {
  const shipping = order.shippingCost === 0 ? "Gratis" : formatCLP(order.shippingCost);

  return (
    <aside className="border-b border-border bg-secondary-background p-6 md:p-8 lg:border-b-0 lg:border-l">
      <h2 className="text-2xl font-extrabold tracking-[-0.04em]">Tus discos</h2>
      <div className="mt-4">
        {order.items.map((item) => (
          <div
            key={item.productId}
            className="grid grid-cols-[72px_1fr_auto] items-center gap-4 border-b border-border py-4 last:border-b-0"
          >
            <ItemCover item={item} />
            <div className="min-w-0">
              <p className="font-bold leading-tight">
                {item.artist} — {item.title}
              </p>
              <p className="mono-label mt-1 text-muted-foreground">
                {item.condition} — {conditionLabel(item.condition)} ·{" "}
                {item.quantity} u.
              </p>
              <p className="mono-label mt-1 text-muted-foreground">
                Vendido por {item.sellerName ?? "Groove33"}
              </p>
            </div>
            <strong className="text-sm">{formatCLP(item.subtotal)}</strong>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-2 text-sm">
        <div className="flex items-center justify-between gap-4">
          <span>Subtotal</span>
          <span>{formatCLP(order.subtotal)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span>Envío</span>
          <span>{shipping}</span>
        </div>
        <div className="mt-2 flex items-end justify-between gap-4 border-t border-border pt-4">
          <span className="mono-label text-muted-foreground">Total</span>
          <strong className="text-2xl tracking-[-0.04em]">{formatCLP(order.total)}</strong>
        </div>
      </div>

      <div className="mt-6 grid gap-4 border-t border-border pt-5">
        <div>
          <p className="mono-label text-muted-foreground">Dirección de envío</p>
          <p className="mt-1 font-semibold">
            {order.shippingRecipient} · {order.shippingAddress}, {order.shippingComuna},{" "}
            {order.shippingRegion}
          </p>
        </div>
        <div>
          <p className="mono-label text-muted-foreground">Método de pago</p>
          <p className="mt-1 font-semibold">Fintoc · Transferencia bancaria</p>
        </div>
      </div>
    </aside>
  );
}
