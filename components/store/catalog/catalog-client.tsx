"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";

import { CatalogFilters } from "@/components/store/catalog/catalog-filters";
import { CatalogGrid } from "@/components/store/catalog/catalog-grid";
import { CatalogPagination } from "@/components/store/catalog/catalog-pagination";
import { CatalogToolbar } from "@/components/store/catalog/catalog-toolbar";
import { useCatalogFilters } from "@/components/store/catalog/use-catalog-filters";
import { toProduct } from "@/lib/api/mappers";
import type {
  Category,
  PageResponse,
  ProductSummary,
} from "@/lib/api/types";
import type { GenreOption } from "@/lib/catalog/config";
import { cn } from "@/lib/utils";

export function CatalogClient({
  initialPage,
  categories,
}: {
  initialPage: PageResponse<ProductSummary>;
  categories: Category[];
}) {
  const filters = useCatalogFilters(categories);

  const products = useMemo(
    () => initialPage.content.map((product) => toProduct(product)),
    [initialPage],
  );

  const genreOptions = useMemo<GenreOption[]>(() => {
    if (categories.length > 0) {
      return categories
        .filter((category) => category.productCount > 0)
        .map((category) => ({
          slug: category.slug,
          name: category.name,
        }));
    }

    const unique = new Map<string, GenreOption>();
    for (const product of products) {
      const slug = product.categorySlug ?? product.genre.toLowerCase();
      if (!unique.has(slug)) {
        unique.set(slug, { slug, name: product.genre });
      }
    }
    return [...unique.values()];
  }, [categories, products]);

  const total = initialPage.totalElements;
  const page = initialPage.page + 1;
  const totalPages = Math.max(1, initialPage.totalPages);
  const from =
    products.length === 0 ? 0 : initialPage.page * initialPage.size + 1;
  const to =
    products.length === 0
      ? 0
      : Math.min(initialPage.page * initialPage.size + products.length, total);
  const activeFilterCount =
    filters.selectedTypes.length +
    filters.selectedGenres.length +
    (filters.selectedOnSale ? 1 : 0);

  const filterProps = {
    selectedTypes: filters.selectedTypes,
    onToggleType: filters.toggleType,
    onSale: filters.selectedOnSale,
    onToggleOnSale: filters.toggleOnSale,
    genreOptions,
    selectedGenres: filters.selectedGenres,
    onToggleGenre: filters.toggleGenre,
    onClear: filters.clearFilters,
  };

  return (
    <div className="grid lg:grid-cols-[260px_1fr]">
      <aside
        id="catalog-filters"
        className="hidden border-r border-border p-6 md:p-8 lg:sticky lg:top-[75px] lg:block lg:self-start"
      >
        <div className="mb-6 flex items-center gap-2">
          <SlidersHorizontal className="size-4" />
          <p className="font-heading">Filtros</p>
        </div>
        <CatalogFilters idPrefix="desktop" {...filterProps} />
      </aside>

      <div
        id="catalog-content"
        aria-busy={filters.isPending}
        className={cn(
          "min-w-0 transition-opacity motion-reduce:transition-none",
          filters.isPending && "opacity-60",
        )}
      >
        <CatalogToolbar
          from={from}
          to={to}
          total={total}
          sort={filters.sort}
          onSortChange={filters.updateSort}
        />

        <details className="border-b border-border px-6 py-4 lg:hidden">
          <summary className="mono-label flex cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
            <span>Filtros ({activeFilterCount})</span>
            <ChevronDown
              className="details-chevron size-4 transition-transform motion-reduce:transition-none"
              aria-hidden="true"
            />
          </summary>
          <div className="pt-6">
            <CatalogFilters idPrefix="mobile" {...filterProps} />
          </div>
        </details>

        <CatalogGrid
          products={products}
          onClearFilters={filters.clearFilters}
        />

        <CatalogPagination
          page={page}
          totalPages={totalPages}
          onPageChange={filters.goToPage}
        />
      </div>
    </div>
  );
}
