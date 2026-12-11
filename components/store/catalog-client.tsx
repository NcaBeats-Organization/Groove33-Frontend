"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { CatalogSkeleton } from "@/components/ui/skeletons";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { catalogApi } from "@/lib/api/catalog";
import type { Category } from "@/lib/api/types";
import { toProduct } from "@/lib/api/mappers";
import { useDelayedLoading } from "@/lib/hooks/use-delayed-loading";
import { formatNumber } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

const types: { value: "nuevo" | "usado"; label: string }[] = [
  { value: "nuevo", label: "Nuevos / Sellados" },
  { value: "usado", label: "Usados" },
];

type CatalogType = (typeof types)[number]["value"];

const PAGE_SIZE = 9;

const sortOptions = [
  { value: "recientes", label: "Más recientes" },
  { value: "precio-asc", label: "Precio: menor a mayor" },
  { value: "precio-desc", label: "Precio: mayor a menor" },
  { value: "artista", label: "Artista: A–Z" },
];

type SortValue = (typeof sortOptions)[number]["value"];

function parseSort(value: string | null): SortValue {
  return sortOptions.some((option) => option.value === value)
    ? (value as SortValue)
    : "recientes";
}

function parsePage(value: string | null): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function FilterPanel({
  idPrefix,
  selectedTypes,
  onToggleType,
  onSale,
  onToggleOnSale,
  genreOptions,
  selectedGenres,
  onToggleGenre,
  onClear,
}: {
  idPrefix: string;
  selectedTypes: CatalogType[];
  onToggleType: (value: CatalogType) => void;
  onSale: boolean;
  onToggleOnSale: () => void;
  genreOptions: { slug: string; name: string }[];
  selectedGenres: string[];
  onToggleGenre: (slug: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="mono-label mb-3 text-muted-foreground">Tipo</p>
        <div className="grid gap-2.5">
          {types.map((type) => (
            <div key={type.value} className="flex items-center gap-2.5">
              <Checkbox
                id={`${idPrefix}-type-${type.value}`}
                checked={selectedTypes.includes(type.value)}
                onCheckedChange={() => onToggleType(type.value)}
              />
              <Label
                htmlFor={`${idPrefix}-type-${type.value}`}
                className="text-sm font-medium"
              >
                {type.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <p className="mono-label mb-3 text-muted-foreground">Ofertas</p>
        <div className="flex items-center gap-2.5">
          <Checkbox
            id={`${idPrefix}-on-sale`}
            checked={onSale}
            onCheckedChange={onToggleOnSale}
          />
          <Label htmlFor={`${idPrefix}-on-sale`} className="text-sm font-medium">
            Solo con descuento
          </Label>
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="mono-label text-muted-foreground">Género</p>
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-semibold underline underline-offset-4 hover:text-main"
          >
            Limpiar
          </button>
        </div>
        <div className="grid gap-2.5">
          {genreOptions.map((genre) => (
            <div key={genre.slug} className="flex items-center gap-2.5">
              <Checkbox
                id={`${idPrefix}-genre-${genre.slug}`}
                checked={selectedGenres.includes(genre.slug)}
                onCheckedChange={() => onToggleGenre(genre.slug)}
              />
              <Label
                htmlFor={`${idPrefix}-genre-${genre.slug}`}
                className="text-sm font-medium"
              >
                {genre.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export function CatalogClient() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const estadoParam = searchParams.get("estado");

  // La URL es la fuente de verdad de los filtros que llegan desde enlaces
  // externos: tipo, género y formato.
  const selectedTypes = useMemo<CatalogType[]>(
    () =>
      estadoParam === "usado"
        ? ["usado"]
        : estadoParam === "nuevo"
          ? ["nuevo"]
          : [],
    [estadoParam],
  );

  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const showSkeleton = useDelayedLoading(loading);
  const sort = parseSort(searchParams.get("orden"));
  const page = parsePage(searchParams.get("pagina"));
  const selectedOnSale = searchParams.get("oferta") === "1";

  const genreOptions = useMemo(() => {
    if (categories.length > 0) {
      return categories
        .filter((category) => category.productCount > 0)
        .map((category) => ({
          slug: category.slug,
          name: category.name,
        }));
    }

    const unique = new Map<string, { slug: string; name: string }>();
    for (const product of items) {
      const slug = product.categorySlug ?? product.genre.toLowerCase();
      if (!unique.has(slug)) {
        unique.set(slug, { slug, name: product.genre });
      }
    }
    return [...unique.values()];
  }, [categories, items]);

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

  function replaceParams(params: URLSearchParams) {
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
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

  function updateSort(next: SortValue) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "recientes") {
      params.delete("orden");
    } else {
      params.set("orden", next);
    }
    params.delete("pagina");
    replaceParams(params);
  }

  useEffect(() => {
    let active = true;

    const loadAllProducts = async () => {
      const first = await catalogApi.products({ size: 48 });
      const content = [...first.content];
      for (let page = 1; page < first.totalPages; page += 1) {
        const next = await catalogApi.products({ page, size: 48 });
        content.push(...next.content);
      }
      return content;
    };

    void Promise.all([
      loadAllProducts(),
      catalogApi.categories().catch(() => [] as Category[]),
    ])
      .then(([content, categoryList]) => {
        if (!active) return;
        setItems(content.map((product) => toProduct(product)));
        setCategories(categoryList);
      })
      .catch(() => {
        if (active) {
          setItems([]);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const genreNameBySlug = useMemo(
    () => new Map(genreOptions.map((genre) => [genre.slug, genre.name])),
    [genreOptions],
  );

  const filtered = useMemo(() => {
    const result = items.filter((product) => {
      const matchesType =
        selectedTypes.length === 0 ||
        (product.used && selectedTypes.includes("usado")) ||
        (!product.used && selectedTypes.includes("nuevo"));
      const matchesGenre =
        selectedGenres.length === 0 ||
        selectedGenres.some(
          (slug) =>
            product.categorySlug === slug ||
            genreNameBySlug.get(slug) === product.genre,
        );

      return (
        matchesType &&
        matchesGenre &&
        (!selectedOnSale || (product.discountPercent ?? 0) > 0)
      );
    });

    return [...result].sort((a, b) => {
      if (sort === "precio-asc") return a.price - b.price;
      if (sort === "precio-desc") return b.price - a.price;
      if (sort === "artista") return a.artist.localeCompare(b.artist);
      return b.year - a.year;
    });
  }, [
    items,
    selectedTypes,
    selectedGenres,
    selectedOnSale,
    genreNameBySlug,
    sort,
  ]);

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
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : start + 1;
  const to = Math.min(start + PAGE_SIZE, filtered.length);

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

  const filterProps = {
    selectedTypes,
    onToggleType: toggleType,
    onSale: selectedOnSale,
    onToggleOnSale: toggleOnSale,
    genreOptions,
    selectedGenres,
    onToggleGenre: toggleGenre,
    onClear: clearFilters,
  };

  return (
    <div className="grid lg:grid-cols-[260px_1fr]">
      <aside id="catalog-filters" className="hidden border-r border-border p-6 md:p-8 lg:sticky lg:top-[75px] lg:block lg:self-start">
        <div className="mb-6 flex items-center gap-2">
          <SlidersHorizontal className="size-4" />
          <p className="font-heading">Filtros</p>
        </div>
        <FilterPanel idPrefix="desktop" {...filterProps} />
      </aside>

      <div id="catalog-content" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4 md:px-8">
          <div className="flex items-center gap-4">
            <p className="mono-label text-muted-foreground">
              {filtered.length === 0 ? (
                "Sin resultados"
              ) : (
                <>
                  Mostrando {formatNumber(from)}–{formatNumber(to)} de{" "}
                  {formatNumber(filtered.length)}
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="sort" className="mono-label text-muted-foreground">
              Ordenar
            </Label>
            <Select
              items={sortOptions}
              value={sort}
              onValueChange={(value) => updateSort(value as SortValue)}
              modal={false}
            >
              <SelectTrigger
                id="sort"
                className="h-9 w-[210px]"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <details className="border-b border-border px-6 py-4 lg:hidden">
          <summary className="mono-label flex cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
            <span>
              Filtros ({selectedTypes.length +
                selectedGenres.length +
                (selectedOnSale ? 1 : 0)})
            </span>
            <ChevronDown
              className="details-chevron size-4 transition-transform motion-reduce:transition-none"
              aria-hidden="true"
            />
          </summary>
          <div className="pt-6">
            <FilterPanel idPrefix="mobile" {...filterProps} />
          </div>
        </details>

        {visible.length > 0 ? (
          <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((product: Product) => (
              <ProductCard
                key={product.id}
                product={product}
                className="border-0"
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
            <p className="text-2xl font-extrabold tracking-[-0.04em]">
              No encontramos discos con esos filtros.
            </p>
            <p className="text-muted-foreground">
              Prueba quitando algún filtro.
            </p>
            <Button
              type="button"
              variant="noShadow"
              className="h-auto border border-border bg-main px-5 py-3 font-bold"
              onClick={clearFilters}
            >
              Limpiar filtros
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-6 py-6 md:px-8">
          <p className="mono-label text-muted-foreground">
            Página {safePage} de {totalPages}
          </p>
          <nav aria-label="Paginación" className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => goToPage(safePage - 1)}
              aria-label="Página anterior"
              className="inline-flex items-center justify-center border border-border px-3 py-2 text-sm font-semibold hover:bg-main disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (number) => (
                <button
                  key={number}
                  type="button"
                  onClick={() => goToPage(number)}
                  aria-current={number === safePage ? "page" : undefined}
                  className={cn(
                    "border border-border px-3.5 py-2 text-sm font-semibold hover:bg-main",
                    number === safePage && "bg-foreground text-background hover:bg-foreground",
                  )}
                >
                  {number}
                </button>
              ),
            )}
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => goToPage(safePage + 1)}
              aria-label="Página siguiente"
              className="inline-flex items-center justify-center border border-border px-3 py-2 text-sm font-semibold hover:bg-main disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
