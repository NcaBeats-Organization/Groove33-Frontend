"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  CATALOG_TYPES,
  type CatalogType,
  type GenreOption,
} from "@/lib/catalog/config";

export function CatalogFilters({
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
  genreOptions: GenreOption[];
  selectedGenres: string[];
  onToggleGenre: (slug: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="mono-label mb-3 text-muted-foreground">Tipo</p>
        <div className="grid gap-2.5">
          {CATALOG_TYPES.map((type) => (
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
