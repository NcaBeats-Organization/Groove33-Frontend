import { Suspense } from "react";
import { connection } from "next/server";

import { Container } from "@/components/layout/container";
import { CatalogHeader } from "@/components/store/catalog/catalog-header";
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
      <CatalogHeader />

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogResults searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
