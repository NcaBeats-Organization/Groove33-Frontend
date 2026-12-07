import type { ProductDetail, ProductSummary } from "@/lib/api/types";
import type { Product, Track } from "@/lib/types";

export function toProduct(
  source: ProductSummary | ProductDetail,
  tracks: Track[] = [],
): Product {
  const detail = "description" in source ? source : null;
  const detailTracks: Track[] =
    detail?.tracks.map((track) => ({
      side: track.side as Track["side"],
      position: track.position,
      title: track.title,
      duration: track.duration ?? "",
    })) ?? [];
  const tracklist = (tracks.length ? tracks : detailTracks)
    .slice()
    .sort(
      (a, b) =>
        a.side.localeCompare(b.side) ||
        (a.position ?? 0) - (b.position ?? 0),
    );

  return {
    id: source.sku.toLowerCase(),
    sku: source.sku,
    slug: source.slug,
    title: source.title,
    artist: source.artist,
    price: Number(source.finalPrice),
    originalPrice: Number(source.price),
    salePrice: source.salePrice == null ? undefined : Number(source.salePrice),
    discountPercent: source.discountPercent,
    genre: source.categoryName as Product["genre"],
    categorySlug: source.categorySlug,
    condition: source.condition as Product["condition"],
    sellerName: source.sellerName ?? undefined,
    format: source.format as Product["format"],
    weight: source.weight ?? "",
    rpm: (source.rpm ?? "33⅓ RPM") as Product["rpm"],
    year: source.releaseYear ?? 0,
    label: source.label ?? "",
    country: source.country ?? "",
    coverColor: source.coverColor,
    coverTextColor: source.coverTextColor,
    imageUrl: source.imageUrl ?? undefined,
    used: source.used,
    featured: source.featured,
    stock: source.stock,
    description: detail?.description ?? "",
    tracklist,
  };
}

import type { Blog, BlogSummary } from "@/lib/api/types";
import type { Article } from "@/lib/types";

export function toArticle(source: BlogSummary | Blog): Article {
  const content = "content" in source ? source.content : [];
  const date = source.publishedAt
    ? new Intl.DateTimeFormat("es-CL", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(source.publishedAt))
    : "Sin fecha";
  return {
    slug: source.slug,
    title: source.title,
    excerpt: source.excerpt,
    date,
    author: source.author,
    readTime: source.readTime,
    coverColor: source.coverColor,
    coverTextColor: source.coverTextColor,
    imageUrl: source.imageUrl ?? undefined,
    quote: source.quote ?? "",
    content,
  };
}
