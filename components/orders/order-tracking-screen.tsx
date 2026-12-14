"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

import { Container } from "@/components/layout/container";
import { OrderHistory } from "@/components/orders/order-history";
import { OrderProgress } from "@/components/orders/order-progress";
import { OrderSummary } from "@/components/orders/order-summary";
import { OrderSkeleton } from "@/components/ui/skeletons";
import { ApiError } from "@/lib/api/client";
import { ordersApi } from "@/lib/api/orders";
import type { Order } from "@/lib/api/types";
import { formatDate, formatDateTime } from "@/lib/format";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";
import {
  isPaidOrderStatus,
  isTerminalOrderStatus,
  ORDER_STATUS_LABELS,
  orderStatusBadgeClass,
} from "@/lib/orders/status";

export function OrderTrackingScreen({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const showSkeleton = useDelayedLoading(!order && !error);

  useEffect(() => {
    let active = true;
    let terminal = false;
    let timer: number | undefined;

    const stop = () => {
      terminal = true;
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };

    const load = async () => {
      try {
        const result = await ordersApi.byNumber(orderNumber);
        if (!active) return;
        setOrder(result);
        setError("");
        if (isTerminalOrderStatus(result.status)) stop();
      } catch (cause) {
        if (!active) return;
        if (
          cause instanceof ApiError &&
          (cause.status === 401 || cause.status === 403)
        ) {
          stop();
          router.replace(`/ingresar?next=/mi-cuenta/pedidos/${orderNumber}`);
          return;
        }
        setError("No pudimos cargar este pedido.");
      }
    };

    void load().then(() => {
      if (!active || terminal) return;
      timer = window.setInterval(load, 10_000);
    });

    return () => {
      active = false;
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [orderNumber, router]);

  if (!order) {
    if (!error) {
      return showSkeleton ? <OrderSkeleton /> : null;
    }
    return (
      <Container>
        <div className="grid min-h-[55vh] place-items-center px-6 py-16 text-center">
          <div>
            <p className="mono-label text-muted-foreground">Pedido</p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.04em]">{error}</h1>
            <Link href="/mi-cuenta" className="mt-5 inline-block border border-border bg-main px-5 py-3 text-sm font-bold">
              Volver a mi cuenta
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  const paid = isPaidOrderStatus(order.status);
  const deliveredEvent = [...(order.statusHistory ?? [])]
    .reverse()
    .find((event) => event.status === "DELIVERED");
  const estimatedDelivery = deliveredEvent
    ? formatDateTime(deliveredEvent.occurredAt)
    : order.estimatedDeliveryAt
      ? formatDate(order.estimatedDeliveryAt)
      : "2–4 días hábiles";
  const itemCount = order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <Container>
      <div className="border-b border-border px-6 py-4 md:px-8">
        <p className="mono-label text-muted-foreground">
          <Link href="/mi-cuenta" className="hover:underline">Mi cuenta</Link>
          {" / "}
          <Link href="/mi-cuenta#pedidos" className="hover:underline">Pedidos</Link>
          {" / "}
          <span className="text-foreground">#{order.orderNumber}</span>
        </p>
      </div>

      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 py-8 md:px-8">
        <div className="flex flex-col gap-2">
          <p className="mono-label text-muted-foreground">
            {formatDate(order.createdAt)} · {itemCount} {itemCount === 1 ? "disco" : "discos"}
          </p>
          <h1 className="display-section">Pedido #{order.orderNumber}</h1>
        </div>
        <span
          className={`border border-border px-4 py-2.5 mono-label shadow-[4px_4px_0_#111] ${orderStatusBadgeClass(order.status)}`}
        >
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </section>

      {paid ? <OrderProgress status={order.status} /> : null}

      {!paid ? (
        <section className="border-b border-border px-6 py-5 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-main p-4 text-sm font-semibold">
            <p>
              {order.status === "PENDING_PAYMENT"
                ? order.paymentRedirectUrl
                  ? "Tu pago quedó pendiente. Puedes retomarlo desde el enlace de pago."
                  : "Estamos esperando la confirmación del pago. El seguimiento se activará cuando se confirme."
                : "Este pedido no tiene un envío activo. Revisa el historial o contáctanos si necesitas ayuda."}
            </p>
            {order.status === "PENDING_PAYMENT" && order.paymentRedirectUrl ? (
              <a
                href={order.paymentRedirectUrl}
                className="border border-border bg-foreground px-4 py-2.5 font-bold text-background"
              >
                Pagar ahora
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="grid gap-6 border-b border-border px-6 py-7 md:px-8 sm:grid-cols-3">
        <div>
          <p className="mono-label text-muted-foreground">
            {order.status === "DELIVERED" ? "Entregado" : "Entrega estimada"}
          </p>
          <strong className="mt-1 block text-lg">{estimatedDelivery}</strong>
        </div>
        <div>
          <p className="mono-label text-muted-foreground">Entrega</p>
          <strong className="mt-1 block text-lg">Despacho a domicilio</strong>
        </div>
        <div>
          <p className="mono-label text-muted-foreground">N° de seguimiento</p>
          <strong className="mt-1 block text-lg">
            {order.trackingCode ?? "Se generará al confirmar el pago"}
          </strong>
        </div>
      </section>

      <div className="flex flex-wrap lg:flex-nowrap">
        <div className="min-w-0 flex-1 border-b border-border lg:border-b-0 lg:border-r">
          <OrderHistory order={order} />

          <section className="border-b border-border p-6 md:p-8">
            <h2 className="text-[1.75rem] font-extrabold tracking-[-0.04em]">
              ¿Necesitas ayuda?
            </h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Si hay un problema con tu pedido, escríbenos con el número #{order.orderNumber}
              {" "}y lo revisamos.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/contacto"
                className="border border-border bg-foreground px-5 py-3 text-sm font-bold text-background"
              >
                Contactar a Groove33
              </Link>
            </div>
          </section>

          <section className="p-6 md:p-8">
            <Link
              href="/mi-cuenta#pedidos"
              className="inline-flex items-center gap-1.5 text-sm font-semibold underline"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Volver a mis pedidos
            </Link>
          </section>
        </div>

        <div className="w-full lg:w-[420px] lg:shrink-0">
          <OrderSummary order={order} />
        </div>
      </div>
    </Container>
  );
}
