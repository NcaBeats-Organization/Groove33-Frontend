"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Container } from "@/components/layout/container";
import { ordersApi } from "@/lib/api/orders";
import type { Order } from "@/lib/api/types";
import { formatCLP } from "@/lib/format";

export default function PaymentFailedPage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    const number = new URLSearchParams(window.location.search).get("order") ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrderNumber(number);
    if (number) {
      void ordersApi.byNumber(number).then(setOrder).catch(() => undefined);
    }
  }, []);

  return (
    <Container>
      <div className="grid min-h-[70vh] place-items-center px-6 py-16">
        <div className="w-full max-w-2xl border-2 border-border bg-background p-6 shadow-[8px_8px_0_#111] md:p-10">
          <p className="mono-label text-muted-foreground">Pago</p>
          <h1 className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
            No pudimos completar el pago.
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            No se realizó ningún cobro. Puedes volver al carrito y reintentar el pago.
            {orderNumber ? ` Pedido #${orderNumber}.` : ""}
            {order ? ` Total: ${formatCLP(order.total)}.` : ""}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/pago" className="border border-border bg-main px-5 py-3 text-sm font-bold">
              Reintentar pago
            </Link>
            <Link href="/carrito" className="border border-border bg-background px-5 py-3 text-sm font-bold">
              Volver al carrito
            </Link>
            <Link href="/catalogo" className="border border-border bg-background px-5 py-3 text-sm font-bold">
              Seguir comprando
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
