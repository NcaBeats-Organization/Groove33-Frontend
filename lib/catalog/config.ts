export const CATALOG_TYPES: { value: "nuevo" | "usado"; label: string }[] = [
  { value: "nuevo", label: "Nuevos / Sellados" },
  { value: "usado", label: "Usados" },
];

export type CatalogType = (typeof CATALOG_TYPES)[number]["value"];

export const PAGE_SIZE = 9;

export const SORT_OPTIONS: {
  value: "recientes" | "precio-asc" | "precio-desc" | "artista";
  label: string;
}[] = [
  { value: "recientes", label: "Más recientes" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
  { value: "artista", label: "Artista: A–Z" },
];

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export interface GenreOption {
  slug: string;
  name: string;
}

export function parseSort(value: string | null): SortValue {
  return SORT_OPTIONS.some((option) => option.value === value)
    ? (value as SortValue)
    : "recientes";
}

export function parsePage(value: string | null): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}
