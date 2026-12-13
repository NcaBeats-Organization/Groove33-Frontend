import { Suspense } from "react";
import { connection } from "next/server";

import { Container } from "@/components/layout/container";
import { CatalogSkeleton } from "@/components/ui/skeletons";
import { CatalogResults } from "./catalog-results";
import type { CatalogSearchParams } from "@/lib/catalog/search-params";

export const metadata = {
  title: "Catálogo",
  description:
    "Catálogo completo de vinilos nuevos y usados disponibles en Groove33.",
};

export const instant = false;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  await connection();

  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div>
          <p className="mono-label text-muted-foreground">Bodega completa</p>
          <h1 className="display-title mt-3">Catálogo</h1>
        </div>
      </header>

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
