import { apiFetch } from "@/lib/api/client";
import type { ShippingQuote } from "@/lib/api/types";

export const shippingApi = {
  quote: (subtotal: number) =>
    apiFetch<ShippingQuote>(
      `/api/v1/shipping/quote?subtotal=${encodeURIComponent(String(Math.max(0, subtotal)))}`,
    ),
};
