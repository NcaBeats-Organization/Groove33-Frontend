"use client";

import { useEffect, useState } from "react";

import { shippingApi } from "@/lib/api/shipping";
import type { ShippingQuote } from "@/lib/api/types";

interface QuoteState {
  subtotal: number;
  quote: ShippingQuote | null;
}

export function useShippingQuote(subtotal: number) {
  const [state, setState] = useState<QuoteState>({ subtotal, quote: null });

  useEffect(() => {
    let active = true;
    void shippingApi
      .quote(subtotal)
      .then((quote) => {
        if (active) setState({ subtotal, quote });
      })
      .catch(() => {
        if (active) setState({ subtotal, quote: null });
      });
    return () => {
      active = false;
    };
  }, [subtotal]);

  return state.subtotal === subtotal ? state.quote : null;
}
