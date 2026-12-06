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
  category?: string;
  q?: string;
  used?: boolean;
  onSale?: boolean;
  maxPrice?: number;
  page?: number;
  size?: number;
  sort?: string;
}

function queryString(params: Record<string, string | number | boolean | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export const catalogApi = {
  products: (query: ProductQuery = {}) =>
    apiFetch<PageResponse<ProductSummary>>(
      `/api/v1/products${queryString({ ...query })}`,
    ),
  product: (slug: string) =>
    apiFetch<ProductDetail>(`/api/v1/products/${encodeURIComponent(slug)}`),
  featured: () => apiFetch<ProductSummary[]>("/api/v1/products/featured"),
  categories: () => apiFetch<Category[]>("/api/v1/categories"),
  blogs: (query: { q?: string; category?: string; page?: number; size?: number } = {}) =>
    apiFetch<PageResponse<BlogSummary>>(
      `/api/v1/blogs${queryString({ ...query })}`,
    ),
  blog: (slug: string) =>
    apiFetch<Blog>(`/api/v1/blogs/${encodeURIComponent(slug)}`),
};
