import Link from "next/link";

import { Container } from "@/components/layout/container";
import { CoverArt } from "@/components/store/cover-art";
import { ProductCard } from "@/components/store/product-card";
import { buttonVariants } from "@/components/ui/button";
import { catalogApi } from "@/lib/api/catalog";
import { toProduct } from "@/lib/api/mappers";
import type { Product } from "@/lib/types";
import { formatCLP } from "@/lib/format";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export const instant = false;

export const metadata = {
  title: "Discos nuevos y usados en Santiago",
  description:
    "Discos para escuchar dos veces. Vinilos nuevos, usados y reediciones revisados copia por copia en Santiago de Chile.",
};

const grades = [
  { grade: "M", description: "Sin abrir. Sellado de fábrica." },
  { grade: "NM", description: "Casi nuevo. Sin marcas audibles." },
  { grade: "VG+", description: "Uso ligero. Suena limpio." },
  { grade: "VG", description: "Marcas visibles. Escucha con carácter." },
];

export default async function HomePage() {
  let products: Product[] = [];
  let featuredProduct: Product | undefined;

  try {
    const page = await catalogApi.products({ size: 48 });
    products = page.content.map((product) => toProduct(product));
  } catch {
    products = [];
  }

  try {
    const bestSellers = await catalogApi.featured();
    if (bestSellers[0]) {
      featuredProduct = toProduct(bestSellers[0]);
    }
  } catch {
    featuredProduct = undefined;
  }

  const featured =
    featuredProduct ?? products.find((product) => product.featured) ?? products[0];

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
  const used = products.filter((product) => product.used).slice(0, 5);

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
                Vinilos nuevos, usados y reediciones. Cada copia revisada,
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
                  Ver novedades →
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
              <span className="mono-label">Santiago, Chile</span>
              <span className="mono-label">Despacho a todo el país</span>
            </div>
          </div>

          <div className="flex items-center justify-center border-t border-border bg-[#e4ddcc] p-6 md:p-10 lg:border-l lg:border-t-0">
            <div className="w-full max-w-[560px]">
              <div className="mb-4 flex items-center justify-between gap-4">
                <span className="mono-label">
                  {featured.sku ?? featured.id.toUpperCase()} · Portada
                </span>
                <span className="mono-label">
                  {featured.condition} / {featured.used ? "Usado" : "Nuevo"}
                </span>
              </div>
              <Link href={`/discos/${featured.slug}`} className="block">
                <CoverArt product={featured} shadow />
              </Link>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="mono-label text-muted-foreground">
                    Disco destacado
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
                  className="mono-label border-b border-foreground pb-0.5 font-bold hover:text-main"
                >
                  Ver disco →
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

        <section className="border-b border-border px-6 py-12 md:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mono-label text-muted-foreground">
                Índice de usados
              </p>
              <h2 className="display-section mt-2">
                Cada copia, una historia
              </h2>
            </div>
            <Link
              href="/catalogo?estado=usado"
              className="mono-label border-b border-foreground pb-0.5 font-bold hover:text-main"
            >
              Ver todos los usados →
            </Link>
          </div>

          <div className="overflow-x-auto border border-border">
            <div className="min-w-[760px]">
              <div className="mono-label grid grid-cols-[80px_minmax(200px,3fr)_1fr_90px_110px_110px] items-center gap-4 border-b border-border px-6 py-3 text-muted-foreground">
                <span>Código</span>
                <span>Disco</span>
                <span>Género</span>
                <span>Grado</span>
                <span>Precio</span>
                <span />
              </div>
              {used.map((product) => (
                <div
                  key={product.id}
                  className="grid grid-cols-[80px_minmax(200px,3fr)_1fr_90px_110px_110px] items-center gap-4 border-b border-border px-6 py-4 last:border-b-0"
                >
                  <span className="mono-label text-muted-foreground">
                    {product.id.replace("g33-", "G33-")}
                  </span>
                  <Link
                    href={`/discos/${product.slug}`}
                    className="text-lg font-extrabold tracking-[-0.02em] hover:underline"
                  >
                    {product.artist} — {product.title}
                  </Link>
                  <span className="text-sm text-muted-foreground">
                    {product.genre}
                  </span>
                  <span className="mono-label">{product.condition}</span>
                  <span className="text-sm font-bold">
                    {formatCLP(product.price)}
                  </span>
                  <Link
                    href={`/discos/${product.slug}`}
                    className="border border-border px-3 py-2.5 text-center text-sm font-semibold hover:bg-main"
                  >
                    Ver disco
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid border-b border-border sm:grid-cols-2 lg:grid-cols-4">
          {grades.map((item) => (
            <div
              key={item.grade}
              className="flex flex-col gap-2 border-b border-border p-6 last:border-b-0 sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:border-b-0 lg:[&:nth-child(2n)]:border-r lg:last:border-r-0"
            >
              <span className="mono-label text-muted-foreground">Grado</span>
              <strong className="text-5xl font-extrabold leading-none tracking-[-0.05em]">
                {item.grade}
              </strong>
              <span className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </span>
            </div>
          ))}
        </section>
      </Container>
    </>
  );
}
