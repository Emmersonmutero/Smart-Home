"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProductById } from "@/lib/products";

export interface CartEntry {
  id: number;
  quantity: number;
}

interface CartStoreState {
  cartItems: CartEntry[];
  addToCart: (id: number, quantity?: number) => void;
  removeFromCart: (id: number) => void;
  updateCartItemQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
}

const MAX_QTY = 99;

export const useStore = create<CartStoreState>()(
  persist(
    (set) => ({
      cartItems: [],
      addToCart: (id, quantity = 1) =>
        set((state) => {
          const product = getProductById(id);
          if (!product || !product.inStock) return state;
          const safeQty = Math.max(1, Math.min(MAX_QTY, Math.floor(quantity)));
          const existing = state.cartItems.find((item) => item.id === id);
          if (existing) {
            return {
              cartItems: state.cartItems.map((item) =>
                item.id === id
                  ? { ...item, quantity: Math.min(MAX_QTY, item.quantity + safeQty) }
                  : item
              ),
            };
          }
          return {
            cartItems: [...state.cartItems, { id, quantity: safeQty }],
          };
        }),
      removeFromCart: (id) =>
        set((state) => ({
          cartItems: state.cartItems.filter((item) => item.id !== id),
        })),
      updateCartItemQuantity: (id, quantity) =>
        set((state) => {
          const safeQty = Math.floor(quantity);
          return {
            cartItems:
              safeQty <= 0
                ? state.cartItems.filter((item) => item.id !== id)
                : state.cartItems.map((item) =>
                    item.id === id ? { ...item, quantity: Math.min(MAX_QTY, safeQty) } : item
                  ),
          };
        }),
      clearCart: () => set({ cartItems: [] }),
    }),
    {
      name: "smarthome-pro-cart",
      partialize: (state) => ({ cartItems: state.cartItems }),
    }
  )
);
