import Image from "next/image";

import {
  DetailField,
  DetailMetric,
  DetailPanel,
  DetailToolbar,
} from "@/components/dashboard/detail-ui";
import type { Order, VendorOrder } from "@/lib/api/types";
import { formatCLP, formatDate, formatDateTime } from "@/lib/format";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  orderStatusBadgeClass,
} from "@/lib/orders/status";
import { conditionWithLabel } from "@/lib/product-condition";

type DetailOrder = Order | VendorOrder;
type DetailOrderItem = Order["items"][number] | VendorOrder["items"][number];

export type OrderDetailViewProps = {
  backLabel: string;
  onBack: () => void;
} & (
  | {
      role: "ADMIN";
      order: Order;
    }
  | {
      role: "VENDEDOR";
      order: VendorOrder;
    }
);

export function OrderDetailView(props: OrderDetailViewProps) {
  if (props.role === "ADMIN") {
    return (
      <AdminOrderDetail
        order={props.order}
        backLabel={props.backLabel}
        onBack={props.onBack}
      />
    );
  }

  return (
    <VendorOrderDetail
      order={props.order}
      backLabel={props.backLabel}
      onBack={props.onBack}
    />
  );
}

function AdminOrderDetail({
  order,
  backLabel,
  onBack,
}: {
  order: Order;
  backLabel: string;
  onBack: () => void;
}) {
  return (
    <div className="grid gap-5">
      <DetailToolbar backLabel={backLabel} onBack={onBack} />

      <OrderHeader order={order} />
      <AdminMetrics order={order} />

      <div className="grid gap-4 xl:grid-cols-2">
        <CustomerPanel order={order} />
        <PaymentPanel order={order} />
      </div>

      <DetailPanel
        title="Productos"
        subtitle="Todos los discos incluidos en el pedido"
      >
        <OrderItemsTable items={order.items} showSeller />
      </DetailPanel>

      <DetailPanel
        title="Historial de estados"
        subtitle="Últimos movimientos del pedido"
      >
        <OrderStatusHistory order={order} />
      </DetailPanel>

      <DetailPanel
        title="Notas del cliente"
        subtitle="Indicaciones para la entrega"
      >
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {order.notes || "Sin notas."}
        </p>
      </DetailPanel>
    </div>
  );
}

function VendorOrderDetail({
  order,
  backLabel,
  onBack,
}: {
  order: VendorOrder;
  backLabel: string;
  onBack: () => void;
}) {
  return (
    <div className="grid gap-5">
      <DetailToolbar backLabel={backLabel} onBack={onBack} />

      <OrderHeader order={order} />
      <VendorMetrics order={order} />

      <DetailPanel
        title="Productos"
        subtitle="Solo los discos que te corresponden en este pedido"
      >
        <OrderItemsTable items={order.items} showSeller={false} />
      </DetailPanel>

      <DetailPanel
        title="Historial de estados"
        subtitle="Últimos movimientos del pedido"
      >
        <OrderStatusHistory order={order} />
      </DetailPanel>
    </div>
  );
}

function OrderHeader({ order }: { order: DetailOrder }) {
  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <section className="border-2 border-border bg-secondary-background p-4 shadow-[4px_4px_0_#111]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mono-label text-muted-foreground">
            {formatDate(order.createdAt)} · {itemCount}{" "}
            {itemCount === 1 ? "disco" : "discos"}
          </p>
          <h2 className="mt-2 text-[clamp(2rem,4vw,3.5rem)] font-extrabold leading-[0.94] tracking-[-0.05em]">
            Pedido #{order.orderNumber}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={`border border-border px-3 py-2 text-xs font-bold ${orderStatusBadgeClass(order.status)}`}
          >
            {ORDER_STATUS_LABELS[order.status]}
          </span>
          <span className="border border-border bg-background px-3 py-2 text-xs font-bold">
            {PAYMENT_STATUS_LABELS[order.paymentStatus]}
          </span>
        </div>
      </div>
    </section>
  );
}

function AdminMetrics({ order }: { order: Order }) {
  const units = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DetailMetric label="Total del pedido" value={formatCLP(order.total)} />
      <DetailMetric label="Subtotal" value={formatCLP(order.subtotal)} />
      <DetailMetric label="Envío" value={formatCLP(order.shippingCost)} />
      <DetailMetric label="Unidades" value={String(units)} />
    </div>
  );
}

function VendorMetrics({ order }: { order: VendorOrder }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <DetailMetric label="Subtotal vendedor" value={formatCLP(order.vendorSubtotal)} />
      <DetailMetric label="Unidades" value={String(order.vendorUnits)} />
      <DetailMetric label="Estado del pedido" value={ORDER_STATUS_LABELS[order.status]} />
      <DetailMetric label="Estado del pago" value={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
    </div>
  );
}

function CustomerPanel({ order }: { order: Order }) {
  return (
    <DetailPanel title="Cliente y entrega" subtitle="Datos de contacto y despacho">
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <DetailField label="Cliente" value={order.customerEmail} />
        <DetailField label="Recibe" value={order.shippingRecipient} />
        <DetailField label="Teléfono" value={order.shippingPhone ?? "—"} />
        <DetailField label="Dirección" value={order.shippingAddress} />
        <DetailField label="Ciudad" value={order.shippingCity} />
        <DetailField
          label="Comuna / región"
          value={[order.shippingComuna, order.shippingRegion].filter(Boolean).join(", ") || "—"}
        />
        <DetailField label="Seguimiento" value={order.trackingCode ?? "—"} />
        <DetailField
          label="Entrega estimada"
          value={order.estimatedDeliveryAt ? formatDate(order.estimatedDeliveryAt) : "—"}
        />
        <DetailField label="Último cambio" value={formatDateTime(order.statusChangedAt)} />
      </div>
    </DetailPanel>
  );
}

function PaymentPanel({ order }: { order: Order }) {
  return (
    <DetailPanel title="Pago" subtitle="Resumen de cobro">
      <div className="mt-4 grid grid-cols-2 gap-4">
        <DetailField label="Estado" value={PAYMENT_STATUS_LABELS[order.paymentStatus]} />
        <DetailField label="Total" value={formatCLP(order.total)} />
        <DetailField label="Subtotal" value={formatCLP(order.subtotal)} />
        <DetailField label="Envío" value={formatCLP(order.shippingCost)} />
      </div>
    </DetailPanel>
  );
}

function OrderItemsTable({
  items,
  showSeller,
}: {
  items: DetailOrderItem[];
  showSeller: boolean;
}) {
  return (
    <div className="scrollbar mt-4 overflow-x-auto">
      <table className="w-full min-w-[720px] border-2 border-border text-sm">
        <thead className="bg-background">
          <tr className="border-b-2 border-border text-left">
            <th className="p-2">Disco</th>
            <th className="p-2">SKU</th>
            <th className="p-2">Estado</th>
            {showSeller ? <th className="p-2">Vendedor</th> : null}
            <th className="p-2 text-right">Precio</th>
            <th className="p-2 text-right">Cant.</th>
            <th className="p-2 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${item.productId}-${item.sku}`} className="border-b border-border last:border-b-0">
              <td className="p-2">
                <div className="flex items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden border border-border bg-secondary-background">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={`Portada de ${item.title}`}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-[10px] font-bold">
                        G33
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-bold">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.artist}</p>
                  </div>
                </div>
              </td>
              <td className="p-2 font-mono text-xs">{item.sku}</td>
              <td className="p-2">{conditionWithLabel(item.condition)}</td>
              {showSeller ? (
                <td className="p-2">{"sellerName" in item ? item.sellerName : "—"}</td>
              ) : null}
              <td className="p-2 text-right">{formatCLP(item.unitPrice)}</td>
              <td className="p-2 text-right font-bold">{item.quantity}</td>
              <td className="p-2 text-right font-semibold">{formatCLP(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OrderStatusHistory({ order }: { order: DetailOrder }) {
  const events = [...(order.statusHistory ?? [])].reverse();

  if (events.length === 0) {
    return <p className="mt-3 text-sm text-muted-foreground">Todavía no hay movimientos.</p>;
  }

  return (
    <div className="mt-2">
      {events.map((event, index) => (
        <div
          key={`${event.status}-${event.occurredAt}`}
          className="grid gap-3 border-b border-border py-3 last:border-b-0 sm:grid-cols-[170px_18px_1fr]"
        >
          <span className="mono-label text-muted-foreground">
            {formatDateTime(event.occurredAt)}
          </span>
          <span
            aria-hidden="true"
            className={`mt-1 size-3 border border-border ${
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
      ))}
    </div>
  );
}
