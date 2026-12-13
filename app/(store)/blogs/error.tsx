"use client";

import { RouteError } from "@/components/errors/route-error";

export default function BlogsError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <RouteError
      error={error}
      eyebrow="Blogs"
      title="No pudimos cargar los blogs."
      description="Revisa la conexión con el servidor e intenta nuevamente."
      retry={retry}
    />
  );
}
