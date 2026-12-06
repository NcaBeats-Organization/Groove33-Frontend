import { apiFetch, jsonBody } from "@/lib/api/client";
import type { Cart } from "@/lib/api/types";

export const cartApi = {
  get: () => apiFetch<Cart>("/api/v1/cart"),
  add: (slug: string, quantity = 1) =>
    apiFetch<Cart>("/api/v1/cart/by-slug", {
      method: "POST",
      body: jsonBody({ slug, quantity }),
    }),
  update: (productId: number, quantity: number) =>
    apiFetch<Cart>(`/api/v1/cart/${productId}`, {
      method: "PUT",
      body: jsonBody({ productId, quantity }),
    }),
  remove: (productId: number) =>
    apiFetch<Cart>(`/api/v1/cart/${productId}`, { method: "DELETE" }),
  clear: () => apiFetch<void>("/api/v1/cart", { method: "DELETE" }),
};
