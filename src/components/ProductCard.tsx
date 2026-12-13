import Image from "next/image";
import Link from "next/link";
import { cartonPrice, formatPrice } from "@/lib/pricing";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const firstOption = product.cartonOptions[0];
  const totalStock = product.cartonOptions.reduce(
    (sum, o) => sum + o.stockCartons,
    0,
  );
  const outOfStock = totalStock === 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-sand-100">
        <Image
          src={product.images[0]}
          alt={`${product.name} — ${product.color}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 start-3 rounded-full bg-ink-900/85 px-3 py-1 text-xs font-bold text-white">
          {product.category}
        </span>
        {outOfStock && (
          <span className="absolute top-3 end-3 rounded-full bg-red-700 px-3 py-1 text-xs font-bold text-white">
            نفد المخزون
          </span>
        )}
        {!outOfStock && totalStock <= 5 && (
          <span className="absolute top-3 end-3 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-ink-900">
            متبقي {totalStock} كراتين
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-sm font-bold text-brand-700">{product.brand}</p>
        <h3 className="text-lg font-extrabold leading-snug text-ink-900">
          <Link href={`/products/${product.slug}`} className="hover:text-brand-700">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-ink-500">
          اللون: {product.color} · يباع بالكرتون ({firstOption.pairsPerCarton} زوجاً
          {product.cartonOptions.length > 1 ? " أو 24 زوجاً" : ""})
        </p>

        <div className="mt-auto border-t border-dashed border-sand-200 pt-3">
          <p className="flex items-baseline justify-between">
            <span className="text-sm text-ink-500">سعر الزوج</span>
            <span className="font-bold text-ink-900">
              {formatPrice(firstOption.pricePerPair)}
            </span>
          </p>
          <p className="mt-1 flex items-baseline justify-between">
            <span className="text-sm text-ink-500">
              سعر الكرتون ({firstOption.pairsPerCarton} زوجاً)
            </span>
            <span className="text-xl font-black text-brand-700">
              {formatPrice(cartonPrice(firstOption))}
            </span>
          </p>
          <Link
            href={`/products/${product.slug}`}
            className={`mt-3 block rounded-xl px-4 py-2.5 text-center font-bold transition-colors ${
              outOfStock
                ? "pointer-events-none bg-sand-100 text-ink-500"
                : "bg-brand-600 text-white hover:bg-brand-700"
            }`}
            aria-disabled={outOfStock}
          >
            {outOfStock ? "غير متوفر حالياً" : "اختر الكرتون وأضف للسلة"}
          </Link>
        </div>
      </div>
    </article>
  );
}
