import { apiFetch, jsonBody } from "@/lib/api/client";
import type { Order, PageResponse, PaymentStart } from "@/lib/api/types";

export interface CheckoutPayload {
  shippingRecipient: string;
  shippingPhone?: string;
  shippingAddress: string;
  shippingCity: string;
  shippingRegionId: number;
  shippingComunaId: number;
  notes?: string;
  useWallet: boolean;
}

export const ordersApi = {
  checkout: (payload: CheckoutPayload) =>
    apiFetch<PaymentStart>("/api/v1/orders", {
      method: "POST",
      body: jsonBody(payload),
    }),
  mine: (page = 0, size = 10) =>
    apiFetch<PageResponse<Order>>(`/api/v1/orders?page=${page}&size=${size}`),
  byNumber: (orderNumber: string) =>
    apiFetch<Order>(`/api/v1/orders/${encodeURIComponent(orderNumber)}`),
};
