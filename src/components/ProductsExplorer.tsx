"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { EmptyState } from "./EmptyState";
import {
  EMPTY_FILTERS,
  FilterPanel,
  type ProductFilters,
} from "./FilterPanel";
import { CloseIcon, SearchIcon } from "./icons";

export function ProductsExplorer({
  products,
  initialCategory = "",
}: {
  products: Product[];
  initialCategory?: string;
}) {
  const [filters, setFilters] = useState<ProductFilters>({
    ...EMPTY_FILTERS,
    category: initialCategory,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  const results = useMemo(() => {
    const query = filters.search.trim();
    const min = filters.minPrice ? Number(filters.minPrice) : null;
    const max = filters.maxPrice ? Number(filters.maxPrice) : null;

    const filtered = products.filter((p) => {
      const pricePerPair = p.cartonOptions[0].pricePerPair;
      if (filters.category && p.category !== filters.category) return false;
      if (filters.brand && p.brand !== filters.brand) return false;
      if (filters.color && p.color !== filters.color) return false;
      if (min !== null && pricePerPair < min) return false;
      if (max !== null && pricePerPair > max) return false;
      if (
        query &&
        !`${p.name} ${p.brand} ${p.color} ${p.category}`.includes(query)
      )
        return false;
      return true;
    });

    switch (filters.sort) {
      case "price-asc":
        return filtered.sort(
          (a, b) => a.cartonOptions[0].pricePerPair - b.cartonOptions[0].pricePerPair,
        );
      case "price-desc":
        return filtered.sort(
          (a, b) => b.cartonOptions[0].pricePerPair - a.cartonOptions[0].pricePerPair,
        );
      default:
        return filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  }, [filters, products]);

  const reset = () => setFilters(EMPTY_FILTERS);
  const panel = (idPrefix: string) => (
    <FilterPanel
      brands={[...new Set(products.map((p) => p.brand))]}
      categories={[...new Set(products.map((p) => p.category))]}
      colors={[...new Set(products.map((p) => p.color))]}
      filters={filters}
      onChange={setFilters}
      onReset={reset}
      idPrefix={idPrefix}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black text-ink-900">منتجات الجملة</h1>
      <p className="mt-2 text-ink-500">
        كل المنتجات تباع بالكرتون، والحد الأدنى درزن واحد (12 زوجاً).
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* فلاتر الشاشات الكبيرة */}
        <aside className="hidden lg:block">
          <div className="sticky top-32 rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
            <h2 className="mb-5 text-lg font-extrabold text-ink-900">تصفية النتائج</h2>
            {panel("desktop-filter")}
          </div>
        </aside>

        <section aria-label="قائمة المنتجات">
          <div className="mb-5 flex items-center justify-between gap-3">
            <p role="status" className="font-bold text-ink-700">
              {results.length} منتج
            </p>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl bg-ink-900 px-5 py-2.5 font-extrabold text-white lg:hidden"
              aria-haspopup="dialog"
            >
              الفلاتر والترتيب
            </button>
          </div>

          {results.length === 0 ? (
            <EmptyState
              title="لا توجد نتائج مطابقة"
              description="جرّب تغيير الفلاتر أو توسيع نطاق السعر، أو أعد تعيين الفلاتر لعرض كل المنتجات."
              icon={<SearchIcon className="h-8 w-8" />}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* درج الفلاتر على الجوال */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="فلاتر المنتجات">
          <button
            type="button"
            aria-label="إغلاق الفلاتر"
            className="absolute inset-0 bg-ink-900/60"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="animate-rise absolute inset-y-0 start-0 w-80 max-w-[85vw] overflow-y-auto bg-sand-50 p-5 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-ink-900">تصفية النتائج</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="إغلاق"
                className="rounded-lg p-2 text-ink-700 hover:bg-sand-100"
              >
                <CloseIcon />
              </button>
            </div>
            {panel("mobile-filter")}
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="mt-6 w-full rounded-xl bg-brand-600 px-4 py-3 font-extrabold text-white hover:bg-brand-700"
            >
              عرض {results.length} منتج
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
