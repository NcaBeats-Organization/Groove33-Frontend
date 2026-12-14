import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";

import { CoverArt } from "@/components/store/cover-art";
import { getProductsCached } from "@/lib/api/catalog-cache";
import { toProduct } from "@/lib/api/mappers";
import { formatCLP } from "@/lib/format";

export async function RelatedProducts({
  categorySlug,
  currentSlug,
}: {
  categorySlug: string;
  currentSlug: string;
}) {
  await connection();

  let related: ReturnType<typeof toProduct>[] = [];
  try {
    const page = await getProductsCached({
      category: categorySlug,
      size: 4,
    });
    related = page.content
      .filter((item) => item.slug !== currentSlug)
      .slice(0, 4)
      .map((item) => toProduct(item));
  } catch {
    related = [];
  }

  return (
    <section className="border-t border-border px-6 py-10 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mono-label text-muted-foreground">
            También en la bodega
          </p>
          <h2 className="display-section mt-2">Mismo género</h2>
        </div>
        <Link
          href={`/catalogo?genero=${encodeURIComponent(categorySlug)}`}
          className="mono-label inline-flex items-center gap-1.5 border-b border-foreground pb-0.5 font-bold hover:text-main"
        >
          Ver todos
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      {related.length > 0 ? (
        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <Link
              key={item.id}
              href={`/discos/${item.slug}`}
              className="group flex flex-col gap-4 bg-background p-4"
            >
              <CoverArt product={item} />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="mono-label text-muted-foreground">
                    {item.id.replace("g33-", "G33-")}
                  </p>
                  <p className="text-xl font-extrabold leading-none tracking-[-0.03em] group-hover:underline">
                    {item.title}
                  </p>
                  <p className="mono-label mt-1 text-muted-foreground">
                    {item.artist}
                  </p>
                </div>
                <p className="text-sm font-bold">{formatCLP(item.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No hay más discos de este género disponibles.
        </p>
      )}
    </section>
  );
}
