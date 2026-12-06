import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { CatalogClient } from "@/components/store/catalog-client";
import { catalogApi } from "@/lib/api/catalog";
import { formatNumber } from "@/lib/format";

export const metadata = {
  title: "Catálogo",
  description:
    "Catálogo completo de vinilos nuevos y usados disponibles en Groove33.",
};

function CatalogFallback() {
  return (
    <div className="grid place-items-center px-6 py-20 text-muted-foreground">
      <p className="mono-label">Cargando catálogo…</p>
    </div>
  );
}

export const instant = false;

export default async function CatalogPage() {
  let count: number | null = null;
  try {
    const page = await catalogApi.products({ size: 1 });
    count = page.totalElements;
  } catch {
    count = null;
  }
  return (
    <Container className="lg:flex lg:h-[calc(100svh-113px)] lg:flex-col lg:overflow-hidden">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8 lg:shrink-0">
        <div>
          <p className="mono-label text-muted-foreground">Bodega completa</p>
          <h1 className="display-title mt-3">Catálogo</h1>
        </div>
        {count !== null ? (
          <p className="mono-label pb-2 text-muted-foreground">
            {formatNumber(count)} discos disponibles
          </p>
        ) : null}
      </header>
      <div className="lg:min-h-0 lg:flex-1">
        <Suspense fallback={<CatalogFallback />}>
          <CatalogClient />
        </Suspense>
      </div>
    </Container>
  );
}
