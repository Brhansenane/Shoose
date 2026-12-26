"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/store/cart";
import {
  cartonPrice,
  formatNumber,
  formatPrice,
  lineTotal,
  totalPairs,
} from "@/lib/pricing";
import type { ResolvedCartItem } from "@/lib/types";
import { QuantityStepper } from "./QuantityStepper";
import { TrashIcon } from "./icons";

export function CartItemRow({ line }: { line: ResolvedCartItem }) {
  const setCartons = useCartStore((s) => s.setCartons);
  const removeItem = useCartStore((s) => s.removeItem);
  const { item, product, option } = line;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-sand-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-sand-100 sm:w-36"
      >
        <Image
          src={product.images[0]}
          alt={`${product.name} — ${product.color}`}
          fill
          sizes="144px"
          className="object-cover"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-brand-700">{product.brand}</p>
        <h3 className="text-lg font-extrabold text-ink-900">
          <Link href={`/products/${product.slug}`} className="hover:text-brand-700">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-ink-500">
          {option.label} · اللون: {product.color} · رقم الموديل: {product.modelNumber}
        </p>
        <p className="mt-1 text-sm text-ink-500">
          سعر الزوج: {formatPrice(option.pricePerPair)} · سعر الكرتون:{" "}
          {formatPrice(cartonPrice(option))}
        </p>
        <p className="mt-1 text-sm font-semibold text-ink-500">
          المتوفر في المخزون: {option.stockCartons} كرتون
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <QuantityStepper
          value={item.cartons}
          max={option.stockCartons}
          onChange={(v) => setCartons(item.productId, item.cartonOptionId, v, option.stockCartons)}
          label={`عدد كراتين ${product.name}`}
        />
        <div className="text-end">
          <p className="text-sm text-ink-500">
            {item.cartons} كرتون = {formatNumber(totalPairs(option, item.cartons))} زوج
          </p>
          <p className="text-xl font-black text-brand-700">
            {formatPrice(lineTotal(option, item.cartons))}
          </p>
        </div>
        <button
          type="button"
          onClick={() => removeItem(item.productId, item.cartonOptionId)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-bold text-red-700 transition-colors hover:bg-red-50"
          aria-label={`حذف ${product.name} من السلة`}
        >
          <TrashIcon className="h-4 w-4" />
          حذف
        </button>
      </div>
    </article>
  );
}
