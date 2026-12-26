"use client";

import { create } from "zustand";
import type { Product } from "@/lib/types";

/** كتالوج المنتجات القادم من قاعدة البيانات عبر /api/products */
type CatalogState = {
  products: Product[];
  loaded: boolean;
  load: () => Promise<void>;
};

export const useCatalogStore = create<CatalogState>()((set, get) => ({
  products: [],
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = (await res.json()) as { products: Product[] };
      set({ products: data.products ?? [], loaded: true });
    } catch {
      set({ loaded: true });
    }
  },
}));
