"use client";

import { RouteError } from "@/components/errors/route-error";

export default function CartError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteError
      error={error}
      eyebrow="Carrito"
      title="No pudimos cargar tu carrito."
      description="Revisa la conexión con el servidor e intenta nuevamente."
      retry={retry}
    />
  );
}
