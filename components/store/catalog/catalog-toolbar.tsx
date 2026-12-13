"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SORT_OPTIONS, type SortValue } from "@/lib/catalog/config";
import { formatNumber } from "@/lib/format";

export function CatalogToolbar({
  from,
  to,
  total,
  sort,
  onSortChange,
}: {
  from: number;
  to: number;
  total: number;
  sort: SortValue;
  onSortChange: (value: SortValue) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4 md:px-8">
      <div className="flex items-center gap-4">
        <p className="mono-label text-muted-foreground">
          {total === 0 ? (
            "Sin resultados"
          ) : (
            <>
              Mostrando {formatNumber(from)}–{formatNumber(to)} de{" "}
              {formatNumber(total)}
            </>
          )}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Label htmlFor="sort" className="mono-label text-muted-foreground">
          Ordenar
        </Label>
        <Select
          items={SORT_OPTIONS}
          value={sort}
          onValueChange={(value) => onSortChange(value as SortValue)}
          modal={false}
        >
          <SelectTrigger id="sort" className="h-9 w-[210px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
