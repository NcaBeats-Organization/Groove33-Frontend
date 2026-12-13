"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useMemo } from "react";

import { CatalogFilters } from "@/components/store/catalog/catalog-filters";
import { CatalogGrid } from "@/components/store/catalog/catalog-grid";
import { CatalogPagination } from "@/components/store/catalog/catalog-pagination";
import { CatalogToolbar } from "@/components/store/catalog/catalog-toolbar";
import { useCatalogFilters } from "@/components/store/catalog/use-catalog-filters";
import { useCatalogProducts } from "@/components/store/catalog/use-catalog-products";
import { CatalogSkeleton } from "@/components/ui/skeletons";
import {
  PAGE_SIZE,
  type GenreOption,
} from "@/lib/catalog/config";
import { filterAndSortProducts } from "@/lib/catalog/filter-products";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";

export function CatalogClient() {
  const { items, categories, loading, loadError } = useCatalogProducts();
  const filters = useCatalogFilters(categories);
  const showSkeleton = useDelayedLoading(loading);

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
    for (const product of items) {
      const slug = product.categorySlug ?? product.genre.toLowerCase();
      if (!unique.has(slug)) {
        unique.set(slug, { slug, name: product.genre });
      }
    }
    return [...unique.values()];
  }, [categories, items]);

  const genreNameBySlug = useMemo(
    () => new Map(genreOptions.map((genre) => [genre.slug, genre.name])),
    [genreOptions],
  );

  const filtered = useMemo(
    () =>
      filterAndSortProducts(items, {
        selectedTypes: filters.selectedTypes,
        selectedGenres: filters.selectedGenres,
        selectedOnSale: filters.selectedOnSale,
        sort: filters.sort,
        genreNameBySlug,
      }),
    [
      items,
      filters.selectedTypes,
      filters.selectedGenres,
      filters.selectedOnSale,
      filters.sort,
      genreNameBySlug,
    ],
  );

  if (loading) {
    return showSkeleton ? <CatalogSkeleton /> : null;
  }

  if (loadError) {
    return (
      <div className="grid place-items-center gap-4 px-6 py-20 text-center">
        <p className="mono-label text-muted-foreground">Catálogo</p>
        <h2 className="text-3xl font-extrabold tracking-[-0.04em]">
          No pudimos cargar el catálogo.
        </h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Revisa tu conexión e intenta nuevamente.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="border border-border bg-main px-5 py-3 text-sm font-bold shadow-[4px_4px_0_#111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
        >
          Recargar
        </button>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(filters.page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : start + 1;
  const to = Math.min(start + PAGE_SIZE, filtered.length);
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

      <div id="catalog-content" className="min-w-0">
        <CatalogToolbar
          from={from}
          to={to}
          total={filtered.length}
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
          products={visible}
          onClearFilters={filters.clearFilters}
        />

        <CatalogPagination
          page={safePage}
          totalPages={totalPages}
          onPageChange={filters.goToPage}
        />
      </div>
    </div>
  );
}
