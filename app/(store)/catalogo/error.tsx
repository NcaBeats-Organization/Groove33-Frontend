"use client";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function CatalogError({ reset }: { reset: () => void }) {
  return (
    <Container>
      <div className="grid place-items-center gap-4 px-6 py-20 text-center">
        <p className="mono-label text-muted-foreground">Catálogo</p>
        <h1 className="text-3xl font-extrabold tracking-[-0.04em]">
          No pudimos cargar el catálogo.
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Revisa la conexión con el servidor e intenta nuevamente.
        </p>
        <Button type="button" onClick={reset}>
          Reintentar
        </Button>
      </div>
    </Container>
  );
}
