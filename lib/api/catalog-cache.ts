import { cacheLife } from "next/cache";

import { catalogApi, type ProductQuery } from "@/lib/api/catalog";

export interface BlogQuery {
  q?: string;
  page?: number;
  size?: number;
}

const PUBLIC_FETCH: RequestInit = { credentials: "omit" };

export async function getProductsCached(query: ProductQuery = {}) {
  "use cache";
  cacheLife("minutes");
  return catalogApi.products(query, PUBLIC_FETCH);
}

export async function getCatalogPageCached(query: ProductQuery) {
  "use cache";
  cacheLife("minutes");
  return catalogApi.products(query, PUBLIC_FETCH);
}

export async function getProductCached(slug: string) {
  "use cache";
  cacheLife("minutes");
  return catalogApi.product(slug, PUBLIC_FETCH);
}

export async function getFeaturedCached() {
  "use cache";
  cacheLife("minutes");
  return catalogApi.featured(PUBLIC_FETCH);
}

export async function getCategoriesCached() {
  "use cache";
  cacheLife("minutes");
  return catalogApi.categories(PUBLIC_FETCH);
}

export async function getBlogsCached(query: BlogQuery = {}) {
  "use cache";
  cacheLife("minutes");
  return catalogApi.blogs(query, PUBLIC_FETCH);
}

export async function getBlogCached(slug: string) {
  "use cache";
  cacheLife("minutes");
  return catalogApi.blog(slug, PUBLIC_FETCH);
}
