import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { ProductDetailClient } from "@/components/store/product-detail-client";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RelatedProductsSkeleton } from "@/components/ui/skeletons";
import { getProductCached } from "@/lib/api/catalog-cache";
import { ApiError } from "@/lib/api/client";
import { toProduct } from "@/lib/api/mappers";
import { conditionWithLabel } from "@/lib/product-condition";

import { RelatedProducts } from "./related-products";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  try {
    const detail = await getProductCached(slug);
    return {
      title: `${detail.title} — ${detail.artist}`,
      description: detail.description ?? undefined,
    };
  } catch {
    return { title: "Disco no encontrado" };
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let detail;
  try {
    detail = await getProductCached(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  const product = toProduct(detail);
  const tracklist = product.tracklist ?? [];
  const sidePositions = new Map<string, number>();
  const numberedTracklist = tracklist.map((track) => {
    const position =
      track.position ?? (sidePositions.get(track.side) ?? 0) + 1;
    sidePositions.set(track.side, position);
    return { ...track, displayPosition: position };
  });

  return (
    <Container>
      <div className="border-b border-border px-6 py-4 md:px-8">
        <Breadcrumb>
          <BreadcrumbList className="mono-label text-muted-foreground">
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/" />}>Inicio</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link href="/catalogo" />}>
                Catálogo
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage className="text-foreground">
                {product.id.replace("g33-", "G33-")}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <ProductDetailClient product={product} />

      <section className="border-t border-border px-6 py-10 md:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="display-section">Detalles de prensado</h2>
          <span className="mono-label text-muted-foreground">
            {product.label} · {product.year}
          </span>
        </div>
        <div className="grid border border-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Sello", product.label],
            ["País de prensado", product.country],
            ["Año", String(product.year)],
            ["Formato", `${product.format} · ${product.rpm}`],
            ["Peso", product.weight],
            ["Carátula", conditionWithLabel(product.condition)],
            ["Vinilo", conditionWithLabel(product.condition)],
            ["Género", product.genre],
          ].map(([label, value]) => (
            <div
              key={label}
              className="border-b border-border p-4 last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:[&:nth-child(odd)]:border-r lg:last:border-r-0"
            >
              <p className="mono-label text-muted-foreground">{label}</p>
              <p className="mt-2 text-lg font-bold leading-tight">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border px-6 py-10 md:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="display-section">Lista de temas</h2>
          <span className="mono-label text-muted-foreground">
            {tracklist.length} temas · {product.format}
          </span>
        </div>
        <Table className="border border-border">
          <TableHeader>
            <TableRow className="border-b border-border bg-secondary-background">
              <TableHead className="mono-label w-16 text-muted-foreground">
                Lado
              </TableHead>
              <TableHead className="mono-label text-muted-foreground">
                Tema
              </TableHead>
              <TableHead className="mono-label w-24 text-right text-muted-foreground">
                Duración
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {numberedTracklist.map((track, index) => (
              <TableRow
                key={`${track.side}-${track.title}-${index}`}
                className="border-b border-border last:border-b-0"
              >
                <TableCell className="mono-label text-muted-foreground">
                  {track.side}
                  {track.displayPosition}
                </TableCell>
                <TableCell className="font-semibold">{track.title}</TableCell>
                <TableCell className="mono-label text-right text-muted-foreground">
                  {track.duration}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <Suspense fallback={<RelatedProductsSkeleton />}>
        <RelatedProducts
          categorySlug={detail.categorySlug}
          currentSlug={detail.slug}
        />
      </Suspense>
    </Container>
  );
}
