"use client";

import { RouteError } from "@/components/errors/route-error";

export default function CheckoutError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteError
      error={error}
      eyebrow="Pago"
      title="No pudimos cargar el checkout."
      description="Revisa la conexión con el servidor e intenta nuevamente."
      retry={retry}
    />
  );
}
