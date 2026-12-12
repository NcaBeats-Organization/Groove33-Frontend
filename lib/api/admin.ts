import { apiFetch, jsonBody } from "@/lib/api/client";
import type {
  AdminUser,
  Blog,
  BlogSummary,
  Dashboard,
  Order,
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

export const adminApi = {
  dashboard: (days = 28) =>
    apiFetch<Dashboard>(`/api/v1/admin/dashboard?days=${days}`),
  orders: (page = 0, size = 20) =>
    apiFetch<PageResponse<Order>>(`/api/v1/admin/orders?page=${page}&size=${size}`),
  order: (orderNumber: string) =>
    apiFetch<Order>(`/api/v1/admin/orders/${encodeURIComponent(orderNumber)}`),
  products: (page = 0, size = 20) =>
    apiFetch<PageResponse<ProductSummary>>(`/api/v1/admin/products?page=${page}&size=${size}`),
  createProduct: (payload: ProductPayload) =>
    apiFetch<ProductDetail>("/api/v1/admin/products", {
      method: "POST",
      body: jsonBody(payload),
    }),
  updateProduct: (id: number, payload: ProductPayload) =>
    apiFetch<ProductDetail>(`/api/v1/admin/products/${id}`, {
      method: "PUT",
      body: jsonBody(payload),
    }),
  deleteProduct: (id: number) =>
    apiFetch<void>(`/api/v1/admin/products/${id}`, { method: "DELETE" }),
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
    apiFetch<AdminUser>("/api/v1/admin/vendors", {
      method: "POST",
      body: jsonBody(payload),
    }),
  updateVendor: (id: number, payload: AdminVendorPayload) =>
    apiFetch<AdminUser>(`/api/v1/admin/vendors/${id}`, {
      method: "PUT",
      body: jsonBody(payload),
    }),
  deleteUser: (id: number) =>
    apiFetch<void>(`/api/v1/admin/users/${id}`, { method: "DELETE" }),
  blogs: (q = "", page = 0, size = 20) =>
    apiFetch<PageResponse<BlogSummary>>(
      `/api/v1/admin/blogs?q=${encodeURIComponent(q)}&page=${page}&size=${size}`,
    ),
  blog: (id: number) => apiFetch<Blog>(`/api/v1/admin/blogs/${id}`),
  createBlog: (payload: BlogPayload) =>
    apiFetch<Blog>("/api/v1/admin/blogs", {
      method: "POST",
      body: jsonBody(payload),
    }),
  updateBlog: (id: number, payload: BlogPayload) =>
    apiFetch<Blog>(`/api/v1/admin/blogs/${id}`, {
      method: "PUT",
      body: jsonBody(payload),
    }),
  deleteBlog: (id: number) =>
    apiFetch<void>(`/api/v1/admin/blogs/${id}`, { method: "DELETE" }),
};

export const vendorApi = {
  dashboard: (days = 28) =>
    apiFetch<VendorDashboard>(`/api/v1/vendor/dashboard?days=${days}`),
  products: (q = "", page = 0, size = 20) =>
    apiFetch<PageResponse<ProductSummary>>(
      `/api/v1/vendor/products?q=${encodeURIComponent(q)}&page=${page}&size=${size}`,
    ),
  createProduct: (payload: ProductPayload) =>
    apiFetch<ProductDetail>("/api/v1/vendor/products", {
      method: "POST",
      body: jsonBody(payload),
    }),
  updateProduct: (id: number, payload: ProductPayload) =>
    apiFetch<ProductDetail>(`/api/v1/vendor/products/${id}`, {
      method: "PUT",
      body: jsonBody(payload),
    }),
  deleteProduct: (id: number) =>
    apiFetch<void>(`/api/v1/vendor/products/${id}`, { method: "DELETE" }),
  orders: (page = 0, size = 20) =>
    apiFetch<PageResponse<VendorOrder>>(`/api/v1/vendor/orders?page=${page}&size=${size}`),
  order: (orderNumber: string) =>
    apiFetch<VendorOrder>(`/api/v1/vendor/orders/${encodeURIComponent(orderNumber)}`),
};
