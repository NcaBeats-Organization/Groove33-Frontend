import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { CatalogClient } from "@/components/store/catalog-client";
import { catalogApi } from "@/lib/api/catalog";
import { products as fallbackProducts } from "@/lib/data";
import { formatNumber } from "@/lib/format";

export const metadata = {
  title: "Catálogo",
  description:
    "Catálogo completo de vinilos nuevos, usados y reediciones disponibles en Groove33.",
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
  let count = fallbackProducts.length;
  try {
    const page = await catalogApi.products({ size: 1 });
    count = page.totalElements;
  } catch {
    // fallback count
  }
  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div>
          <p className="mono-label text-muted-foreground">Bodega completa</p>
          <h1 className="display-title mt-3">Catálogo</h1>
        </div>
        <p className="mono-label pb-2 text-muted-foreground">
          {formatNumber(count)} discos disponibles
        </p>
      </header>
      <Suspense fallback={<CatalogFallback />}>
        <CatalogClient />
      </Suspense>
    </Container>
  );
}
