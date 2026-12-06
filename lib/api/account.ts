import { apiFetch, jsonBody } from "@/lib/api/client";
import type {
  Address,
  Comuna,
  PageResponse,
  ProductSummary,
  Region,
  Wallet,
} from "@/lib/api/types";

export interface AddressPayload {
  label?: string;
  recipient?: string;
  phone?: string;
  street: string;
  regionId: number;
  comunaId: number;
  isDefault: boolean;
}

export const accountApi = {
  wallet: () => apiFetch<Wallet>("/api/v1/wallet"),
  addresses: () => apiFetch<Address[]>("/api/v1/addresses"),
  createAddress: (payload: AddressPayload) =>
    apiFetch<Address>("/api/v1/addresses", {
      method: "POST",
      body: jsonBody(payload),
    }),
  updateAddress: (id: number, payload: AddressPayload) =>
    apiFetch<Address>(`/api/v1/addresses/${id}`, {
      method: "PUT",
      body: jsonBody(payload),
    }),
  deleteAddress: (id: number) =>
    apiFetch<void>(`/api/v1/addresses/${id}`, { method: "DELETE" }),
  regions: () => apiFetch<Region[]>("/api/v1/regions"),
  comunas: (regionId: number) =>
    apiFetch<Comuna[]>(`/api/v1/regions/${regionId}/comunas`),
  wishlist: () => apiFetch<ProductSummary[]>("/api/v1/wishlist"),
  addWishlist: (productId: number) =>
    apiFetch<ProductSummary[]>(`/api/v1/wishlist/${productId}`, { method: "POST" }),
  removeWishlist: (productId: number) =>
    apiFetch<ProductSummary[]>(`/api/v1/wishlist/${productId}`, { method: "DELETE" }),
};

export type WishlistPage = PageResponse<ProductSummary>;
