import { Suspense } from "react";
import { connection } from "next/server";

import { Container } from "@/components/layout/container";
import { CatalogClient } from "@/components/store/catalog-client";
import { CatalogSkeleton } from "@/components/ui/skeletons";
import { getProductsCached } from "@/lib/api/catalog-cache";
import { formatNumber } from "@/lib/format";

export const metadata = {
  title: "Catálogo",
  description:
    "Catálogo completo de vinilos nuevos y usados disponibles en Groove33.",
};

function CatalogFallback() {
  return <CatalogSkeleton />;
}

export const instant = false;

export default async function CatalogPage() {
  await connection();
  let count: number | null = null;
  try {
    const page = await getProductsCached({ size: 1 });
    count = page.totalElements;
  } catch {
    count = null;
  }
  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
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
      <Suspense fallback={<CatalogFallback />}>
        <CatalogClient />
      </Suspense>
    </Container>
  );
}
