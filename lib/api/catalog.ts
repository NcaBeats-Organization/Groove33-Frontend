import { apiFetch } from "@/lib/api/client";
import type {
  Blog,
  BlogSummary,
  Category,
  PageResponse,
  ProductDetail,
  ProductSummary,
} from "@/lib/api/types";

export interface ProductQuery {
  category?: string | string[];
  q?: string;
  used?: boolean;
  onSale?: boolean;
  maxPrice?: number;
  page?: number;
  size?: number;
  sort?: string;
}

function queryString(params: Record<string, string | number | boolean | string[] | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== "") search.append(key, item);
      }
    } else if (value !== "") {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export const catalogApi = {
  products: (query: ProductQuery = {}, init?: RequestInit) =>
    apiFetch<PageResponse<ProductSummary>>(
      `/api/v1/products${queryString({ ...query })}`,
      init,
    ),
  product: (slug: string, init?: RequestInit) =>
    apiFetch<ProductDetail>(`/api/v1/products/${encodeURIComponent(slug)}`, init),
  featured: (init?: RequestInit) =>
    apiFetch<ProductSummary[]>("/api/v1/products/featured", init),
  categories: (init?: RequestInit) =>
    apiFetch<Category[]>("/api/v1/categories", init),
  blogs: (
    query: { q?: string; page?: number; size?: number } = {},
    init?: RequestInit,
  ) =>
    apiFetch<PageResponse<BlogSummary>>(
      `/api/v1/blogs${queryString({ ...query })}`,
      init,
    ),
  blog: (slug: string, init?: RequestInit) =>
    apiFetch<Blog>(`/api/v1/blogs/${encodeURIComponent(slug)}`, init),
};
