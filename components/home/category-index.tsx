import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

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

export function CategoryIndex({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section id="categorias" className="border-b border-border">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div>
          <p className="mono-label text-muted-foreground">Géneros</p>
          <h2 className="display-section mt-2">Explorar por categoría</h2>
        </div>
        <Link
          href="/catalogo"
          className="mono-label inline-flex items-center gap-1.5 border-b border-foreground pb-0.5 font-bold hover:text-main"
        >
          Ver todo el catálogo
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => {
          const hasImage = Boolean(category.imageUrl);
          const text = hasImage ? "#EFEAE0" : readableText(category.color);
          return (
            <Link
              key={category.id}
              href={`/catalogo?genero=${encodeURIComponent(category.slug)}`}
              className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden p-5 transition-opacity hover:opacity-95"
              style={{ backgroundColor: category.color, color: text }}
            >
              {category.imageUrl ? (
                <>
                  <Image
                    src={category.imageUrl}
                    alt={`Collage de portadas de ${category.name}`}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />
                  <span
                    className="absolute inset-x-0 top-0 z-10 h-1.5"
                    style={{ backgroundColor: category.color }}
                  />
                </>
              ) : null}
              <span className="relative z-10 mono-label">
                {String(index + 1).padStart(2, "0")} ·{" "}
                {formatNumber(category.productCount)} discos
              </span>
              <div className="relative z-10 flex items-end justify-between gap-2">
                <strong className="text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[0.92] tracking-[-0.05em]">
                  {category.name}
                </strong>
                <ArrowRight
                  className="size-6 shrink-0 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
