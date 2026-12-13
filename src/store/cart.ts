import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProductById } from "@/data/products";
import type { CartItem, ResolvedCartItem } from "@/lib/types";

type CartState = {
  items: CartItem[];
  /**
   * إضافة كراتين إلى السلة. تُرجع false إذا تجاوز المجموع المخزون
   * (لا تُضاف كمية جزئية بصمت).
   */
  addItem: (productId: string, cartonOptionId: string, cartons: number) => boolean;
  /** تعيين عدد كراتين عنصر (يُقيّد بين 1 والمخزون) */
  setCartons: (productId: string, cartonOptionId: string, cartons: number) => void;
  removeItem: (productId: string, cartonOptionId: string) => void;
  clear: () => void;
};

function findOption(productId: string, cartonOptionId: string) {
  return getProductById(productId)?.cartonOptions.find(
    (o) => o.id === cartonOptionId,
  );
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (productId, cartonOptionId, cartons) => {
        const option = findOption(productId, cartonOptionId);
        if (!option || cartons < 1) return false;
        const existing = get().items.find(
          (i) => i.productId === productId && i.cartonOptionId === cartonOptionId,
        );
        const nextTotal = (existing?.cartons ?? 0) + cartons;
        if (nextTotal > option.stockCartons) return false;

        set((state) => ({
          items: existing
            ? state.items.map((i) =>
                i === existing ? { ...i, cartons: nextTotal } : i,
              )
            : [...state.items, { productId, cartonOptionId, cartons }],
        }));
        return true;
      },

      setCartons: (productId, cartonOptionId, cartons) => {
        const option = findOption(productId, cartonOptionId);
        if (!option) return;
        const clamped = Math.min(Math.max(1, cartons), option.stockCartons);
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.cartonOptionId === cartonOptionId
              ? { ...i, cartons: clamped }
              : i,
          ),
        }));
      },

      removeItem: (productId, cartonOptionId) =>
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(i.productId === productId && i.cartonOptionId === cartonOptionId),
          ),
        })),

      clear: () => set({ items: [] }),
    }),
    { name: "shoe-wholesale-cart" },
  ),
);

/** ربط عناصر السلة بالمنتجات وخيارات الكراتين للعرض والحساب */
export function resolveCartItems(items: CartItem[]): ResolvedCartItem[] {
  return items.flatMap((item) => {
    const product = getProductById(item.productId);
    const option = product?.cartonOptions.find(
      (o) => o.id === item.cartonOptionId,
    );
    return product && option ? [{ item, product, option }] : [];
  });
}

/** إجمالي عدد الكراتين في السلة (لشارة السلة في الترويسة) */
export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.cartons, 0);
}

/**
 * هل انتهى تحميل السلة من localStorage على العميل؟
 * نستخدمه لتجنب اختلاف محتوى الخادم عن العميل عند أول عرض.
 */
export function useCartHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
