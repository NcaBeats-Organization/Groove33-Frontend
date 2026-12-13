import type { Product } from "@/lib/types";
import type { CatalogType, SortValue } from "@/lib/catalog/config";

export interface CatalogFilterValues {
  selectedTypes: CatalogType[];
  selectedGenres: string[];
  selectedOnSale: boolean;
  sort: SortValue;
  genreNameBySlug: Map<string, string>;
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilterValues,
): Product[] {
  const result = products.filter((product) => {
    const matchesType =
      filters.selectedTypes.length === 0 ||
      (product.used && filters.selectedTypes.includes("usado")) ||
      (!product.used && filters.selectedTypes.includes("nuevo"));

    const matchesGenre =
      filters.selectedGenres.length === 0 ||
      filters.selectedGenres.some(
        (slug) =>
          product.categorySlug === slug ||
          filters.genreNameBySlug.get(slug) === product.genre,
      );

    return (
      matchesType &&
      matchesGenre &&
      (!filters.selectedOnSale || (product.discountPercent ?? 0) > 0)
    );
  });

  return [...result].sort((a, b) => {
    if (filters.sort === "precio-asc") return a.price - b.price;
    if (filters.sort === "precio-desc") return b.price - a.price;
    if (filters.sort === "artista") return a.artist.localeCompare(b.artist);
    return b.year - a.year;
  });
}
