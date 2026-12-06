import { create } from "zustand";

import { cartApi } from "@/lib/api/cart";
import type { Cart, CartItem } from "@/lib/api/types";

export interface CartStore {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  hydrated: boolean;
  fetchCart: () => Promise<void>;
  addItem: (slug: string, quantity?: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  reset: () => void;
}

function applyCart(cart: Cart) {
  return {
    items: cart.items,
    totalItems: cart.totalItems,
    subtotal: cart.subtotal,
    hydrated: true,
  };
}

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  totalItems: 0,
  subtotal: 0,
  hydrated: false,

  fetchCart: async () => {
    try {
      const cart = await cartApi.get();
      set(applyCart(cart));
    } catch {
      set({ items: [], totalItems: 0, subtotal: 0, hydrated: true });
    }
  },

  addItem: async (slug, quantity = 1) => {
    const cart = await cartApi.add(slug, quantity);
    set(applyCart(cart));
  },

  removeItem: async (productId) => {
    const cart = await cartApi.remove(productId);
    set(applyCart(cart));
  },

  updateQuantity: async (productId, quantity) => {
    const cart = await cartApi.update(productId, quantity);
    set(applyCart(cart));
  },

  clearCart: async () => {
    await cartApi.clear();
    set({ items: [], totalItems: 0, subtotal: 0, hydrated: true });
  },

  reset: () => set({ items: [], totalItems: 0, subtotal: 0, hydrated: true }),
}));

export const selectTotalItems = (state: CartStore) => state.totalItems;
export const selectSubtotal = (state: CartStore) => state.subtotal;
