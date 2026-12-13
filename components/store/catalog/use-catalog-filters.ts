"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useTransition } from "react";

import type { Category } from "@/lib/api/types";
import {
  parsePage,
  parseSort,
  toggle,
  type CatalogType,
} from "@/lib/catalog/config";

export function useCatalogFilters(categories: Category[]) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const estadoParam = searchParams.get("estado");

  const selectedTypes = useMemo<CatalogType[]>(
    () =>
      estadoParam === "usado"
        ? ["usado"]
        : estadoParam === "nuevo"
          ? ["nuevo"]
          : [],
    [estadoParam],
  );

  const selectedGenres = useMemo(() => {
    const raw = searchParams.getAll("genero");
    return [
      ...new Set(
        raw.map((value) => {
          const category = categories.find(
            (item) =>
              item.slug === value ||
              item.name.toLowerCase() === value.toLowerCase(),
          );
          return category?.slug ?? value;
        }),
      ),
    ];
  }, [categories, searchParams]);

  const sort = parseSort(searchParams.get("orden"));
  const page = parsePage(searchParams.get("pagina"));
  const selectedOnSale = searchParams.get("oferta") === "1";

  function replaceParams(params: URLSearchParams) {
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  function setSelectedTypes(next: CatalogType[]) {
    const params = new URLSearchParams(searchParams.toString());
    const value = next[0];

    if (value) {
      params.set("estado", value);
    } else {
      params.delete("estado");
    }
    params.delete("pagina");

    replaceParams(params);
  }

  function toggleType(value: CatalogType) {
    setSelectedTypes(selectedTypes.includes(value) ? [] : [value]);
  }

  function setListParam(key: string, values: string[]) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(key);
    for (const value of values) {
      params.append(key, value);
    }
    params.delete("pagina");
    replaceParams(params);
  }

  function toggleGenre(slug: string) {
    setListParam("genero", toggle(selectedGenres, slug));
  }

  function toggleOnSale() {
    const params = new URLSearchParams(searchParams.toString());
    if (selectedOnSale) {
      params.delete("oferta");
    } else {
      params.set("oferta", "1");
    }
    params.delete("pagina");
    replaceParams(params);
  }

  function updateSort(next: ReturnType<typeof parseSort>) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "recientes") {
      params.delete("orden");
    } else {
      params.set("orden", next);
    }
    params.delete("pagina");
    replaceParams(params);
  }

  function clearFilters() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("estado");
    params.delete("genero");
    params.delete("oferta");
    params.delete("orden");
    params.delete("pagina");
    replaceParams(params);
  }

  function goToPage(next: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (next <= 1) {
      params.delete("pagina");
    } else {
      params.set("pagina", String(next));
    }
    replaceParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return {
    selectedTypes,
    selectedGenres,
    selectedOnSale,
    sort,
    page,
    isPending,
    toggleType,
    toggleGenre,
    toggleOnSale,
    updateSort,
    clearFilters,
    goToPage,
  };
}
