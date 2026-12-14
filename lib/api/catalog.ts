import { apiFetch } from "@/lib/api/client";
import type { paths } from "@/lib/api/schema";
import type {
  Blog,
  BlogSummary,
  Category,
  PageResponse,
  ProductDetail,
  ProductSummary,
} from "@/lib/api/types";

type ProductListQuery = NonNullable<
  paths["/api/v1/products"]["get"]["parameters"]["query"]
>;

export type ProductQuery = Omit<ProductListQuery, "category"> & {
  category?: string | string[];
};

export type BlogQuery = NonNullable<
  paths["/api/v1/blogs"]["get"]["parameters"]["query"]
>;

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
  blogs: (query: BlogQuery = {}, init?: RequestInit) =>
    apiFetch<PageResponse<BlogSummary>>(
      `/api/v1/blogs${queryString({ ...query })}`,
      init,
    ),
  blog: (slug: string, init?: RequestInit) =>
    apiFetch<Blog>(`/api/v1/blogs/${encodeURIComponent(slug)}`, init),
};
