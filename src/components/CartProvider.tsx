"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { CartItem } from "@/lib/types";

type CartContextValue = {
  items: CartItem[];
  addItem: (productId: string, quantity: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "jax-pastries-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (raw) {
      try {
        setItems(JSON.parse(raw) as CartItem[]);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, mounted]);

  const value = useMemo<CartContextValue>(() => {
    return {
      items,
      addItem(productId, quantity) {
        setItems((current) => {
          const existing = current.find((item) => item.productId === productId);

          if (!existing) {
            return [...current, { productId, quantity }];
          }

          return current.map((item) =>
            item.productId === productId ? { ...item, quantity: item.quantity + quantity } : item
          );
        });
      },
      updateQuantity(productId, quantity) {
        setItems((current) =>
          quantity <= 0 ? current.filter((item) => item.productId !== productId) : current.map((item) => (item.productId === productId ? { ...item, quantity } : item))
        );
      },
      removeItem(productId) {
        setItems((current) => current.filter((item) => item.productId !== productId));
      },
      clearCart() {
        setItems([]);
      },
      totalItems: items.reduce((sum, item) => sum + item.quantity, 0)
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider.");
  }

  return context;
}

