"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Container } from "@/components/layout/container";
import { catalogApi } from "@/lib/api/catalog";
import type { Category } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";

function readableText(hex: string) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return "#111111";
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62
    ? "#111111"
    : "#EFEAE0";
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void catalogApi
      .categories()
      .then((items) => {
        if (active) {
          setCategories(items.filter((category) => category.productCount > 0));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const total = categories.reduce(
    (sum, category) => sum + category.productCount,
    0,
  );

  return (
    <Container>
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-8 pt-12 md:px-8">
        <h1 className="text-[clamp(2.75rem,7vw,6rem)] font-extrabold leading-[0.88] tracking-[-0.06em]">
          Explorar
          <br />
          por categoría
        </h1>
        <span className="mono-label pb-2 text-muted-foreground">
          {loading ? "Cargando…" : `${categories.length} categorías · ${formatNumber(total)} discos`}
        </span>
      </section>

      <section className="grid border-b border-border sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => {
          const text = readableText(category.color);
          return (
            <Link
              key={category.id}
              href={`/catalogo?genero=${encodeURIComponent(category.slug)}`}
              className="flex aspect-[4/3] flex-col justify-between border-b border-r border-border p-5 last:border-r-0 hover:opacity-90"
              style={{ backgroundColor: category.color, color: text }}
            >
              <span className="mono-label">
                {String(index + 1).padStart(2, "0")} · {category.productCount} discos
              </span>
              <div className="flex items-end justify-between gap-2">
                <strong className="text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[0.92] tracking-[-0.05em]">
                  {category.name}
                </strong>
                <span className="text-2xl">→</span>
              </div>
            </Link>
          );
        })}
        {loading && categories.length === 0 ? (
          <div className="col-span-full px-6 py-16 text-muted-foreground">
            <p className="mono-label">Cargando categorías…</p>
          </div>
        ) : null}
        {!loading && categories.length === 0 ? (
          <div className="col-span-full px-6 py-16 text-muted-foreground">
            <p className="mono-label">No hay categorías con discos disponibles.</p>
          </div>
        ) : null}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-5 px-6 py-10 md:px-8">
        <h2 className="text-3xl font-extrabold tracking-[-0.05em]">
          ¿Buscas otra categoría?
        </h2>
        <Link
          href="/catalogo"
          className="border border-border px-5 py-3.5 text-sm font-bold hover:bg-main"
        >
          Ver todo el catálogo →
        </Link>
      </section>
    </Container>
  );
}
