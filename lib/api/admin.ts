import { invalidateStoreTags } from "@/lib/actions/invalidate-store";
import { apiFetch, jsonBody } from "@/lib/api/client";
import { STORE_TAGS, type StoreTag } from "@/lib/cache/tags";
import type {
  AdminOrder,
  AdminUser,
  Blog,
  BlogSummary,
  Dashboard,
  PageResponse,
  ProductDetail,
  ProductSummary,
  VendorDashboard,
  VendorOrder,
} from "@/lib/api/types";

export interface ProductPayload {
  title: string;
  artist: string;
  description?: string;
  price: number;
  salePrice?: number;
  stock: number;
  categoryId: number;
  condition: string;
  format: string;
  weight?: string;
  rpm?: string;
  releaseYear?: number;
  label?: string;
  country?: string;
  coverColor?: string;
  coverTextColor?: string;
  imageUrl: string;
  used: boolean;
  sellerId?: number;
  tracks: { side: string; position: number; title: string; duration?: string }[];
}

export interface BlogPayload {
  title: string;
  excerpt: string;
  coverColor: string;
  coverTextColor: string;
  imageUrl: string;
  content: string;
}

export interface AdminClientPayload {
  email: string;
  password?: string;
  run: string;
  firstName: string;
  lastName: string;
  phone?: string;
  birthDate?: string;
  regionId: number;
  comunaId: number;
  address: string;
  active: boolean;
}

export interface AdminVendorPayload {
  email: string;
  password?: string;
  run: string;
  companyName: string;
  firstName: string;
  lastName: string;
  phone: string;
  regionId?: number;
  comunaId?: number;
  address?: string;
  active: boolean;
}

const PRODUCT_TAGS: StoreTag[] = [
  STORE_TAGS.products,
  STORE_TAGS.categories,
];
const BLOG_TAGS: StoreTag[] = [STORE_TAGS.blogs];

async function invalidateAfter<T>(
  request: Promise<T>,
  tags: StoreTag[],
): Promise<T> {
  const result = await request;
  try {
    await invalidateStoreTags(tags);
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("No se pudo invalidar el cache del storefront.", error);
    }
  }
  return result;
}

export const adminApi = {
  dashboard: (days = 28) =>
    apiFetch<Dashboard>(`/api/v1/admin/dashboard?days=${days}`),
  orders: (page = 0, size = 20) =>
    apiFetch<PageResponse<AdminOrder>>(`/api/v1/admin/orders?page=${page}&size=${size}`),
  order: (orderNumber: string) =>
    apiFetch<AdminOrder>(
      `/api/v1/admin/orders/${encodeURIComponent(orderNumber)}`,
    ),
  products: (page = 0, size = 20) =>
    apiFetch<PageResponse<ProductSummary>>(`/api/v1/admin/products?page=${page}&size=${size}`),
  createProduct: (payload: ProductPayload) =>
    invalidateAfter(
      apiFetch<ProductDetail>("/api/v1/admin/products", {
        method: "POST",
        body: jsonBody(payload),
      }),
      PRODUCT_TAGS,
    ),
  updateProduct: (id: number, payload: ProductPayload) =>
    invalidateAfter(
      apiFetch<ProductDetail>(`/api/v1/admin/products/${id}`, {
        method: "PUT",
        body: jsonBody(payload),
      }),
      PRODUCT_TAGS,
    ),
  deleteProduct: (id: number) =>
    invalidateAfter(
      apiFetch<void>(`/api/v1/admin/products/${id}`, { method: "DELETE" }),
      PRODUCT_TAGS,
    ),
  users: (q = "", page = 0, size = 20) =>
    apiFetch<PageResponse<AdminUser>>(
      `/api/v1/admin/users?q=${encodeURIComponent(q)}&page=${page}&size=${size}`,
    ),
  createUser: (payload: AdminClientPayload) =>
    apiFetch<AdminUser>("/api/v1/admin/users", {
      method: "POST",
      body: jsonBody(payload),
    }),
  updateUser: (id: number, payload: AdminClientPayload) =>
    apiFetch<AdminUser>(`/api/v1/admin/users/${id}`, {
      method: "PUT",
      body: jsonBody(payload),
    }),
  createVendor: (payload: AdminVendorPayload) =>
    invalidateAfter(
      apiFetch<AdminUser>("/api/v1/admin/vendors", {
        method: "POST",
        body: jsonBody(payload),
      }),
      PRODUCT_TAGS,
    ),
  updateVendor: (id: number, payload: AdminVendorPayload) =>
    invalidateAfter(
      apiFetch<AdminUser>(`/api/v1/admin/vendors/${id}`, {
        method: "PUT",
        body: jsonBody(payload),
      }),
      PRODUCT_TAGS,
    ),
  deleteUser: (id: number) =>
    invalidateAfter(
      apiFetch<void>(`/api/v1/admin/users/${id}`, { method: "DELETE" }),
      PRODUCT_TAGS,
    ),
  blogs: (q = "", page = 0, size = 20) =>
    apiFetch<PageResponse<BlogSummary>>(
      `/api/v1/admin/blogs?q=${encodeURIComponent(q)}&page=${page}&size=${size}`,
    ),
  blog: (id: number) => apiFetch<Blog>(`/api/v1/admin/blogs/${id}`),
  createBlog: (payload: BlogPayload) =>
    invalidateAfter(
      apiFetch<Blog>("/api/v1/admin/blogs", {
        method: "POST",
        body: jsonBody(payload),
      }),
      BLOG_TAGS,
    ),
  updateBlog: (id: number, payload: BlogPayload) =>
    invalidateAfter(
      apiFetch<Blog>(`/api/v1/admin/blogs/${id}`, {
        method: "PUT",
        body: jsonBody(payload),
      }),
      BLOG_TAGS,
    ),
  deleteBlog: (id: number) =>
    invalidateAfter(
      apiFetch<void>(`/api/v1/admin/blogs/${id}`, { method: "DELETE" }),
      BLOG_TAGS,
    ),
};

export const vendorApi = {
  dashboard: (days = 28) =>
    apiFetch<VendorDashboard>(`/api/v1/vendor/dashboard?days=${days}`),
  products: (q = "", page = 0, size = 20) =>
    apiFetch<PageResponse<ProductSummary>>(
      `/api/v1/vendor/products?q=${encodeURIComponent(q)}&page=${page}&size=${size}`,
    ),
  createProduct: (payload: ProductPayload) =>
    invalidateAfter(
      apiFetch<ProductDetail>("/api/v1/vendor/products", {
        method: "POST",
        body: jsonBody(payload),
      }),
      PRODUCT_TAGS,
    ),
  updateProduct: (id: number, payload: ProductPayload) =>
    invalidateAfter(
      apiFetch<ProductDetail>(`/api/v1/vendor/products/${id}`, {
        method: "PUT",
        body: jsonBody(payload),
      }),
      PRODUCT_TAGS,
    ),
  deleteProduct: (id: number) =>
    invalidateAfter(
      apiFetch<void>(`/api/v1/vendor/products/${id}`, { method: "DELETE" }),
      PRODUCT_TAGS,
    ),
  orders: (page = 0, size = 20) =>
    apiFetch<PageResponse<VendorOrder>>(`/api/v1/vendor/orders?page=${page}&size=${size}`),
  order: (orderNumber: string) =>
    apiFetch<VendorOrder>(`/api/v1/vendor/orders/${encodeURIComponent(orderNumber)}`),
};
