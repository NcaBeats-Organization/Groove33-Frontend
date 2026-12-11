"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";
import { ordersApi } from "@/lib/api/orders";
import type { Order } from "@/lib/api/types";
import { formatCLP } from "@/lib/format";

export default function PaymentSuccessPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const number = new URLSearchParams(window.location.search).get("order") ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrderNumber(number);
  }, []);

  useEffect(() => {
    if (!orderNumber) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const load = async () => {
      try {
        const result = await ordersApi.byNumber(orderNumber);
        if (!active) return;
        setOrder(result);
        if (result.paymentStatus === "PENDING" && attempts < 12) {
          timer = setTimeout(() => setAttempts((value) => value + 1), 2500);
        }
      } catch {
        if (active) setError("No pudimos encontrar tu pedido.");
      }
    };
    void load();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [orderNumber, attempts]);

  const confirmed = order?.paymentStatus === "SUCCEEDED";
  const failed = order?.paymentStatus === "FAILED" || order?.paymentStatus === "CANCELLED";

  return (
    <Container>
      <div className="grid min-h-[70vh] place-items-center px-6 py-16">
        <div className="w-full max-w-2xl border-2 border-border bg-background p-6 shadow-[8px_8px_0_#111] md:p-10">
          <p className="mono-label text-muted-foreground">Pago</p>
          <h1 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            {confirmed ? "Pago confirmado." : failed ? "El pago no se completó." : "Estamos confirmando tu pago."}
          </h1>

          {!orderNumber ? (
            <p className="mt-4 border border-border bg-main p-4 font-semibold">
              Falta el número de pedido.
            </p>
          ) : null}

          {error ? (
            <p className="mt-4 border border-border bg-main p-4 font-semibold">{error}</p>
          ) : null}

          {order ? (
            <div className="mt-6 grid gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-secondary-background p-4">
                <div>
                  <p className="mono-label text-muted-foreground">Pedido</p>
                  <p className="text-xl font-extrabold">#{order.orderNumber}</p>
                </div>
                <div className="text-right">
                  <p className="mono-label text-muted-foreground">Total</p>
                  <p className="text-xl font-extrabold">{formatCLP(order.total)}</p>
                </div>
              </div>

              <div className="grid gap-2">
                {order.items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between gap-4 border-b border-border pb-2 text-sm">
                    <span>
                      {item.quantity} × {item.artist} — {item.title}
                    </span>
                    <strong>{formatCLP(item.subtotal)}</strong>
                  </div>
                ))}
              </div>

              {!confirmed && !failed ? (
                <div className="border border-border bg-main p-4">
                  <p className="font-bold">Estamos esperando la confirmación de Fintoc.</p>
                  <p className="mt-1 text-sm">Esta página se actualizará automáticamente. No cierres el navegador.</p>
                </div>
              ) : null}

              {order.trackingCode ? (
                <p className="mono-label text-muted-foreground">
                  Seguimiento: {order.trackingCode}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/mi-cuenta/pedidos/${order.orderNumber}`}
                  className="border border-border bg-main px-5 py-3 text-sm font-bold"
                >
                  Ver seguimiento
                </Link>
                <Link href="/mi-cuenta" className="border border-border bg-background px-5 py-3 text-sm font-bold">
                  Ver mi cuenta
                </Link>
              </div>
            </div>
          ) : orderNumber && !error ? (
            <div className="mt-5 grid gap-3">
              <Skeleton className="h-7 w-56" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-12 w-40" />
            </div>
          ) : null}
        </div>
      </div>
    </Container>
  );
}
