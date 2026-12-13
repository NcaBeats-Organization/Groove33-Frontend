import type { ProductQuery } from "@/lib/api/catalog";
import { PAGE_SIZE, parsePage, parseSort } from "@/lib/catalog/config";

export type CatalogSearchParams = Record<
  string,
  string | string[] | undefined
>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function all(value: string | string[] | undefined) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function parseCatalogSearchParams(
  params: CatalogSearchParams,
): ProductQuery {
  const estado = first(params.estado);
  const categories = all(params.genero).filter(Boolean);
  const selectedOnSale = first(params.oferta) === "1";
  const sort = parseSort(first(params.orden) ?? null);
  const page = parsePage(first(params.pagina) ?? null);

  return {
    used: estado === "usado" ? true : estado === "nuevo" ? false : undefined,
    onSale: selectedOnSale ? true : undefined,
    category: categories.length > 0 ? categories : undefined,
    sort,
    page: page - 1,
    size: PAGE_SIZE,
  };
}
