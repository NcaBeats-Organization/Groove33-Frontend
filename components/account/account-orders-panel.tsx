import Link from "next/link";

import type { Order } from "@/lib/api/types";
import { ORDER_STATUS_LABELS } from "@/lib/orders/status";

export function AccountOrdersPanel({ orders }: { orders: Order[] }) {
  const dateFormatter = new Intl.DateTimeFormat("es-CL");

  return (
    <section
      id="pedidos"
      className="border-b border-border px-6 py-8 md:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">
          Pedidos recientes
        </h2>
        <span className="mono-label text-muted-foreground">
          Últimos {orders.length}
        </span>
      </div>
      <div className="mt-5 grid gap-3">
        {orders.slice(0, 6).map((order) => (
          <Link
            key={order.id}
            href={`/mi-cuenta/pedidos/${order.orderNumber}`}
            className="grid gap-3 border border-border p-4 hover:bg-secondary-background sm:grid-cols-[130px_1fr_150px_120px] sm:items-center"
          >
            <span className="mono-label text-muted-foreground">
              #{order.orderNumber}
            </span>
            <span className="font-semibold">
              {order.items
                .map((item) => `${item.artist} — ${item.title}`)
                .join(" · ")}
            </span>
            <span className="mono-label text-muted-foreground">
              {dateFormatter.format(new Date(order.createdAt))}
            </span>
            <span className="mono-label border border-border bg-secondary-background px-2.5 py-1.5 text-center">
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </Link>
        ))}
        {orders.length === 0 ? (
          <p className="text-muted-foreground">Aún no tienes pedidos.</p>
        ) : null}
      </div>
    </section>
  );
}
