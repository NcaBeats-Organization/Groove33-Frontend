"use client";

import { RouteError } from "@/components/errors/route-error";

export default function AccountError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteError
      error={error}
      eyebrow="Mi cuenta"
      title="No pudimos cargar tu cuenta."
      description="Revisa la conexión con el servidor e intenta nuevamente."
      retry={retry}
    />
  );
}
