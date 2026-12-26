"use client";

import Link from "next/link";
import { resolveCartItems, useCartHydrated, useCartStore } from "@/store/cart";
import { useCatalogStore } from "@/store/catalog";
import { useEffect } from "react";
import { CartItemRow } from "@/components/CartItemRow";
import { EmptyState } from "@/components/EmptyState";
import { OrderSummary } from "@/components/OrderSummary";
import { CartIcon } from "@/components/icons";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const mounted = useCartHydrated();

  const catalog = useCatalogStore((s) => s.products);
  const catalogLoaded = useCatalogStore((s) => s.loaded);
  const loadCatalog = useCatalogStore((s) => s.load);
  useEffect(() => { void loadCatalog(); }, [loadCatalog]);
  const lines = resolveCartItems(items, catalog);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black text-ink-900">سلة التسوق</h1>
      <p className="mt-2 text-ink-500">
        الكميات بالكراتين، والحد الأدنى كرتون واحد لكل منتج.
      </p>

      <div className="mt-8">
        {!mounted || !catalogLoaded ? (
          <div role="status" aria-label="جارٍ تحميل السلة" className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-sand-100" />
            ))}
          </div>
        ) : lines.length === 0 ? (
          <EmptyState
            title="سلتك فارغة"
            description="لم تضف أي كراتين بعد. تصفح المنتجات واختر نوع الكرتون المناسب لمنشأتك."
            actionLabel="تصفح المنتجات"
            actionHref="/products"
            icon={<CartIcon className="h-8 w-8" />}
          />
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
            <section aria-label="عناصر السلة" className="space-y-4">
              {lines.map((line) => (
                <CartItemRow
                  key={`${line.item.productId}-${line.item.cartonOptionId}`}
                  line={line}
                />
              ))}
              <div className="flex flex-wrap justify-between gap-3 pt-2">
                <Link
                  href="/products"
                  className="rounded-xl border border-brand-600 px-5 py-2.5 font-extrabold text-brand-700 transition-colors hover:bg-brand-50"
                >
                  متابعة التسوق
                </Link>
                <button
                  type="button"
                  onClick={clear}
                  className="rounded-xl px-5 py-2.5 font-bold text-red-700 transition-colors hover:bg-red-50"
                >
                  إفراغ السلة
                </button>
              </div>
            </section>

            <div className="space-y-4 lg:sticky lg:top-32">
              <OrderSummary lines={lines} />
              <Link
                href="/checkout"
                className="block rounded-2xl bg-brand-600 px-6 py-4 text-center text-lg font-black text-white transition-colors hover:bg-brand-700"
              >
                إتمام الطلب
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
