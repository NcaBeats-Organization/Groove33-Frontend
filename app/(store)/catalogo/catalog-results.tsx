import { connection } from "next/server";

import { CatalogClient } from "@/components/store/catalog/catalog-client";
import {
  getCatalogPageCached,
  getCategoriesCached,
} from "@/lib/api/catalog-cache";
import {
  parseCatalogSearchParams,
  type CatalogSearchParams,
} from "@/lib/catalog/search-params";

export async function CatalogResults({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  await connection();

  const params = await searchParams;
  const query = parseCatalogSearchParams(params);

  const [firstPage, categories] = await Promise.all([
    getCatalogPageCached(query),
    getCategoriesCached().catch(() => []),
  ]);

  let initialPage = firstPage;
  if (
    initialPage.totalPages > 0 &&
    (query.page ?? 0) >= initialPage.totalPages
  ) {
    initialPage = await getCatalogPageCached({
      ...query,
      page: initialPage.totalPages - 1,
    });
  }

  return (
    <CatalogClient initialPage={initialPage} categories={categories} />
  );
}
