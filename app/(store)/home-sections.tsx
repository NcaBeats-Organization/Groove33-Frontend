import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";

import { CategoryIndex } from "@/components/home/category-index";
import { CoverArt } from "@/components/store/cover-art";
import { ProductCard } from "@/components/store/product-card";
import {
  getCategoriesCached,
  getFeaturedCached,
  getProductsCached,
} from "@/lib/api/catalog-cache";
import { toProduct } from "@/lib/api/mappers";
import type { Category } from "@/lib/api/types";
import { conditionLabel } from "@/lib/product-condition";
import type { Product } from "@/lib/types";

export async function HomeFeatured() {
  await connection();

  const [featuredResult, productsResult] = await Promise.allSettled([
    getFeaturedCached(),
    getProductsCached({ size: 4 }),
  ]);

  const featuredItem =
    featuredResult.status === "fulfilled" ? featuredResult.value[0] : null;
  const fallbackItem =
    productsResult.status === "fulfilled"
      ? productsResult.value.content[0]
      : null;
  const featured = featuredItem
    ? toProduct(featuredItem)
    : fallbackItem
      ? toProduct(fallbackItem)
      : null;

  if (!featured) {
    return (
      <div className="flex flex-col justify-center gap-4 border-t border-border bg-[#e4ddcc] p-6 md:p-10 lg:border-l lg:border-t-0">
        <p className="mono-label text-muted-foreground">Portada</p>
        <p className="max-w-sm text-2xl font-extrabold leading-[0.95] tracking-[-0.04em]">
          No pudimos cargar el disco destacado.
        </p>
        <Link
          href="/catalogo"
          className="mono-label inline-flex w-fit items-center gap-1.5 border-b border-foreground pb-0.5 font-bold hover:text-main"
        >
          Ver catálogo
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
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
  );
}

export async function HomeLatest() {
  await connection();

  let products: Product[] = [];
  try {
    const page = await getProductsCached({ size: 48 });
    products = page.content.map((product) => toProduct(product));
  } catch {
    products = [];
  }

  const latest = products.filter((product) => !product.used).slice(0, 4);

  return (
    <section id="novedades" className="border-b border-border">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border px-6 pb-6 pt-12 md:px-8">
        <div>
          <p className="mono-label text-muted-foreground">Recién llegados</p>
          <h2 className="display-section mt-2">Nuevos en la bodega</h2>
        </div>
        <span className="mono-label text-muted-foreground">
          {String(latest.length).padStart(2, "0")} de {products.length} discos
        </span>
      </div>
      {latest.length > 0 ? (
        <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {latest.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              className="border-0"
            />
          ))}
        </div>
      ) : (
        <div className="px-6 py-10 text-sm text-muted-foreground md:px-8">
          No pudimos cargar las novedades.{" "}
          <Link href="/catalogo" className="font-bold underline">
            Ver catálogo
          </Link>
        </div>
      )}
    </section>
  );
}

export async function HomeCategories() {
  await connection();

  let categories: Category[] = [];
  try {
    categories = (await getCategoriesCached()).filter(
      (category) => category.productCount > 0,
    );
  } catch {
    categories = [];
  }

  return <CategoryIndex categories={categories} />;
}
