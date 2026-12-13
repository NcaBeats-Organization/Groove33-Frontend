import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import { CoverArt } from "@/components/store/cover-art";
import { CategoryIndex } from "@/components/store/category-index";
import { ProductCard } from "@/components/store/product-card";
import { buttonVariants } from "@/components/ui/button";
import {
  getCategoriesCached,
  getFeaturedCached,
  getProductsCached,
} from "@/lib/api/catalog-cache";
import { toProduct } from "@/lib/api/mappers";
import type { Category } from "@/lib/api/types";
import { CONDITION_INFO, CONDITIONS, conditionLabel } from "@/lib/product-condition";
import type { Product } from "@/lib/types";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export const instant = false;

export const metadata = {
  title: "Discos nuevos y usados",
  description:
    "Discos para escuchar dos veces. Vinilos nuevos y usados revisados copia por copia, con despacho a todo Chile.",
};

export default async function HomePage() {
  await connection();
  let products: Product[] = [];
  let categories: Category[] = [];
  let featuredProduct: Product | undefined;

  const [productsResult, categoriesResult, featuredResult] =
    await Promise.allSettled([
      getProductsCached({ size: 48 }),
      getCategoriesCached(),
      getFeaturedCached(),
    ]);

  if (productsResult.status === "fulfilled") {
    products = productsResult.value.content.map((product) => toProduct(product));
  }

  if (categoriesResult.status === "fulfilled") {
    categories = categoriesResult.value.filter(
      (category) => category.productCount > 0,
    );
  }

  if (featuredResult.status === "fulfilled" && featuredResult.value[0]) {
    featuredProduct = toProduct(featuredResult.value[0]);
  }

  const featured = featuredProduct ?? products[0];

  if (!featured) {
    return (
      <Container>
        <section className="px-6 py-20 md:px-8">
          <p className="mono-label text-muted-foreground">Bodega</p>
          <h1 className="mt-3 display-title">No pudimos cargar el catálogo.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Revisa la conexión con el servidor e intenta nuevamente en unos minutos.
          </p>
        </section>
      </Container>
    );
  }

  const latest = products.filter((product) => !product.used).slice(0, 4);

  return (
    <>
      <Container>
        <section className="grid border-b border-border lg:grid-cols-2">
          <div className="flex flex-col justify-between gap-12 p-6 md:p-10 lg:p-14">
            <div className="flex flex-col gap-8">
              <p className="mono-label text-muted-foreground">
                {site.seasonLabel}
              </p>
              <h1 className="display-title">
                Discos para
                <br />
                escuchar
                <br />
                <span className="bg-main px-3 text-main-foreground">
                  dos veces.
                </span>
              </h1>
              <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
                Vinilos nuevos y usados. Cada copia revisada,
                descrita y lista para sonar.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="#novedades"
                  className={cn(
                    buttonVariants({ variant: "noShadow" }),
                    "h-auto border border-border bg-foreground px-7 py-4 text-base font-semibold text-background hover:bg-[#2a2a2a]",
                  )}
                >
                  Ver novedades
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/catalogo"
                  className={cn(
                    buttonVariants({ variant: "noShadow" }),
                    "h-auto border border-border bg-transparent px-7 py-4 text-base font-semibold text-foreground hover:bg-secondary-background",
                  )}
                >
                  Catálogo completo
                </Link>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-10 gap-y-2 border-t border-border pt-6">
              <span className="mono-label">Vinilos nuevos y usados</span>
              <span className="mono-label">Despacho a todo Chile</span>
            </div>
          </div>

          <div className="flex items-center justify-center border-t border-border bg-[#e4ddcc] p-6 md:p-10 lg:border-l lg:border-t-0">
            <div className="w-full max-w-[560px]">
              <div className="mb-4 flex items-center justify-between gap-4">
                <span className="mono-label">
                  {featured.sku ?? featured.id.toUpperCase()} · Portada
                </span>
                <span className="mono-label">
                  {featured.condition} · {conditionLabel(featured.condition)} /{" "}
                  {featured.used ? "Usado" : "Nuevo"}
                </span>
              </div>
              <Link href={`/discos/${featured.slug}`} className="block">
                <CoverArt product={featured} shadow priority />
              </Link>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="mono-label text-muted-foreground">
                    Disco recomendado
                  </p>
                  <p className="text-2xl font-extrabold leading-none tracking-[-0.04em]">
                    {featured.title}
                  </p>
                  <p className="mono-label mt-1 text-muted-foreground">
                    {featured.artist}
                  </p>
                </div>
                <Link
                  href={`/discos/${featured.slug}`}
                  className="mono-label inline-flex items-center gap-1.5 border-b border-foreground pb-0.5 font-bold hover:text-main"
                >
                  Ver disco
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="novedades" className="border-b border-border">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
            <div>
              <p className="mono-label text-muted-foreground">Recién llegados</p>
              <h2 className="display-section mt-2">Nuevos en la bodega</h2>
            </div>
            <span className="mono-label text-muted-foreground">
              {String(latest.length).padStart(2, "0")} de {products.length}{" "}
              discos
            </span>
          </div>
          <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                className="border-0"
              />
            ))}
          </div>
        </section>

        <CategoryIndex categories={categories} />

        <section className="grid border-b border-border sm:grid-cols-2 lg:grid-cols-4">
          {CONDITIONS.map((grade) => {
            const info = CONDITION_INFO[grade];
            return (
              <div
                key={grade}
                className="flex flex-col gap-2 border-b border-border p-6 last:border-b-0 sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:border-b-0 lg:[&:nth-child(2n)]:border-r lg:last:border-r-0"
              >
                <span className="mono-label text-muted-foreground">Grado</span>
                <strong className="text-5xl font-extrabold leading-none tracking-[-0.05em]">
                  {grade}
                </strong>
                <span className="text-sm font-bold">{info.label}</span>
                <span className="text-sm leading-relaxed text-muted-foreground">
                  {info.description}
                </span>
              </div>
            );
          })}
        </section>

        <section className="border-b border-border px-6 py-4 md:px-8">
          <Link
            href="/blogs/como-leer-grados-vinilo"
            className="mono-label inline-flex items-center gap-1.5 border-b border-foreground pb-0.5 font-bold hover:text-main"
          >
            ¿Qué significan los grados? Leer guía completa
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </Container>
    </>
  );
}
