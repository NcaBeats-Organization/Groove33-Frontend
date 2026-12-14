"use client";

import { RouteError } from "@/components/errors/route-error";

export default function OrderTrackingError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteError
      error={error}
      eyebrow="Pedido"
      title="No pudimos cargar este pedido."
      description="Revisa la conexión con el servidor e intenta nuevamente."
      retry={retry}
    />
  );
}
