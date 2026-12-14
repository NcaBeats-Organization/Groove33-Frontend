import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";

import { Container } from "@/components/layout/container";
import {
  HomeCategoriesSkeleton,
  HomeFeaturedSkeleton,
  HomeLatestSkeleton,
} from "@/components/ui/skeletons";
import { buttonVariants } from "@/components/ui/button";
import { site } from "@/lib/site";
import {
  CONDITION_INFO,
  CONDITIONS,
} from "@/lib/product-condition";
import { cn } from "@/lib/utils";

import { HomeCategories, HomeFeatured, HomeLatest } from "./home-sections";

export const instant = false;

export const metadata = {
  title: "Discos nuevos y usados",
  description:
    "Discos para escuchar dos veces. Vinilos nuevos y usados revisados copia por copia, con despacho a todo Chile.",
};

export default function HomePage() {
  return (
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
              Vinilos nuevos y usados. Cada copia revisada, descrita y lista
              para sonar.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="#novedades"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-auto bg-foreground px-7 py-4 text-base font-semibold text-background hover:bg-[#2a2a2a]",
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

        <Suspense fallback={<HomeFeaturedSkeleton />}>
          <HomeFeatured />
        </Suspense>
      </section>

      <Suspense fallback={<HomeLatestSkeleton />}>
        <HomeLatest />
      </Suspense>

      <Suspense fallback={<HomeCategoriesSkeleton />}>
        <HomeCategories />
      </Suspense>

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
  );
}
