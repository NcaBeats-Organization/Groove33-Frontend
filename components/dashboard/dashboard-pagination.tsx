"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function DashboardPagination({
  page,
  totalPages,
  totalElements,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
}) {
  const safeTotalPages = Math.max(1, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-secondary-background px-4 py-3">
      <p className="text-sm text-muted-foreground">
        Página {page + 1} de {safeTotalPages} · {totalElements} registros
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1.5 border-2 border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-main disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Anterior
        </button>
        <button
          type="button"
          disabled={page >= safeTotalPages - 1}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1.5 border-2 border-border bg-background px-3 py-2 text-sm font-semibold hover:bg-main disabled:cursor-not-allowed disabled:opacity-40"
        >
          Siguiente
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
