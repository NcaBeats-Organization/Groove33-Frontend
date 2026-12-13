"use client";

import { RouteError } from "@/components/errors/route-error";

export default function ProductError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteError
      error={error}
      eyebrow="Catálogo"
      title="No pudimos cargar este disco."
      description="Revisa la conexión con el servidor e intenta nuevamente."
      retry={retry}
    />
  );
}
