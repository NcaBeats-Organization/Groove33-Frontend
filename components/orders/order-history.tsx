import { formatDateTime } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/orders/status";
import type { Order } from "@/lib/api/types";

export function OrderHistory({ order }: { order: Order }) {
  const events = [...(order.statusHistory ?? [])].reverse();

  return (
    <section className="border-b border-border p-6 md:p-8">
      <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">
        Historial del envío
      </h2>
      <div className="mt-5">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no hay movimientos.</p>
        ) : (
          events.map((event, index) => (
            <div
              key={`${event.status}-${event.occurredAt}`}
              className="grid gap-3 border-b border-border py-4 last:border-b-0 sm:grid-cols-[190px_20px_1fr]"
            >
              <span className="mono-label whitespace-nowrap text-muted-foreground">
                {formatDateTime(event.occurredAt)}
              </span>
              <span
                aria-hidden="true"
                className={`mt-1 size-3.5 border border-border ${
                  index === 0 ? "bg-main" : "bg-foreground"
                }`}
              />
              <div>
                <strong>{ORDER_STATUS_LABELS[event.status]}</strong>
                <p className="mt-1 text-sm text-muted-foreground">
                  {event.note ?? "Actualización del pedido"}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
