"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

export function CatalogPagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-6 py-6 md:px-8">
      <p className="mono-label text-muted-foreground">
        Página {page} de {totalPages}
      </p>
      <nav aria-label="Paginación" className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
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
              onClick={() => onPageChange(number)}
              aria-current={number === page ? "page" : undefined}
              className={cn(
                "border border-border px-3.5 py-2 text-sm font-semibold hover:bg-main",
                number === page && "bg-foreground text-background hover:bg-foreground",
              )}
            >
              {number}
            </button>
          ),
        )}
        <button
          type="button"
          disabled={page === totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Página siguiente"
          className="inline-flex items-center justify-center border border-border px-3 py-2 text-sm font-semibold hover:bg-main disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
