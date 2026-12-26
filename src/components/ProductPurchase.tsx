"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCartStore } from "@/store/cart";
import {
  cartonPrice,
  formatNumber,
  formatPrice,
  lineTotal,
  totalPairs,
} from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { QuantityStepper } from "./QuantityStepper";
import { CheckIcon } from "./icons";

export function ProductPurchase({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);

  const [imageIndex, setImageIndex] = useState(0);
  const [optionId, setOptionId] = useState(product.cartonOptions[0].id);
  const [cartons, setCartons] = useState(1);
  const [feedback, setFeedback] = useState<
    { type: "success" | "error"; message: string } | null
  >(null);

  const option = useMemo(
    () =>
      product.cartonOptions.find((o) => o.id === optionId) ??
      product.cartonOptions[0],
    [product, optionId],
  );

  const alreadyInCart =
    cartItems.find(
      (i) => i.productId === product.id && i.cartonOptionId === option.id,
    )?.cartons ?? 0;
  const exceedsStock = alreadyInCart + cartons > option.stockCartons;
  const outOfStock = option.stockCartons === 0;

  const handleAdd = () => {
    if (outOfStock) {
      setFeedback({ type: "error", message: "هذا الخيار غير متوفر في المخزون حالياً." });
      return;
    }
    if (exceedsStock) {
      setFeedback({
        type: "error",
        message: `الكمية المطلوبة تتجاوز المخزون المتوفر (${option.stockCartons} كرتون)، ولديك ${alreadyInCart} في السلة.`,
      });
      return;
    }
    const ok = addItem(product.id, option.id, cartons, option.stockCartons);
    setFeedback(
      ok
        ? {
            type: "success",
            message: `أُضيف ${cartons} كرتون (${formatNumber(totalPairs(option, cartons))} زوجاً) إلى السلة.`,
          }
        : { type: "error", message: "تعذرت الإضافة، الكمية تتجاوز المخزون المتوفر." },
    );
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {/* معرض الصور */}
      <div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sand-200 bg-sand-100">
          <Image
            src={product.images[imageIndex]}
            alt={`${product.name} — ${product.color}، صورة ${imageIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        {product.images.length > 1 && (
          <div className="mt-3 flex gap-3" role="group" aria-label="صور المنتج">
            {product.images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setImageIndex(i)}
                aria-label={`عرض الصورة ${i + 1}`}
                aria-pressed={imageIndex === i}
                className={`relative h-20 w-24 overflow-hidden rounded-xl border-2 transition-colors ${
                  imageIndex === i ? "border-brand-600" : "border-transparent"
                }`}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* تفاصيل الشراء */}
      <div>
        <p className="font-extrabold text-brand-700">
          {product.brand} · {product.category}
        </p>
        <h1 className="mt-1 text-3xl font-black leading-tight text-ink-900 sm:text-4xl">
          {product.name}
        </h1>
        <p className="mt-2 font-semibold text-ink-500">
          اللون: {product.color} · رقم الموديل: {product.modelNumber}
        </p>
        <p className="mt-4 leading-relaxed text-ink-700">{product.description}</p>

        <fieldset className="mt-7">
          <legend className="font-extrabold text-ink-900">نوع الكرتون</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {product.cartonOptions.map((o) => {
              const selected = o.id === option.id;
              return (
                <label
                  key={o.id}
                  className={`cursor-pointer rounded-2xl border-2 p-4 transition-colors ${
                    selected
                      ? "border-brand-600 bg-brand-50"
                      : "border-sand-200 bg-white hover:border-brand-300"
                  } ${o.stockCartons === 0 ? "opacity-60" : ""}`}
                >
                  <span className="flex items-start gap-2.5">
                    <input
                      type="radio"
                      name="carton-option"
                      value={o.id}
                      checked={selected}
                      onChange={() => {
                        setOptionId(o.id);
                        setCartons(1);
                        setFeedback(null);
                      }}
                      className="mt-1.5 h-4 w-4 accent-brand-600"
                    />
                    <span>
                      <span className="block font-extrabold text-ink-900">{o.label}</span>
                      <span className="mt-1 block text-sm text-ink-500">
                        سعر الزوج: {formatPrice(o.pricePerPair)}
                      </span>
                      <span className="block text-lg font-black text-brand-700">
                        سعر الكرتون: {formatPrice(cartonPrice(o))}
                      </span>
                      <span
                        className={`mt-1 block text-sm font-bold ${
                          o.stockCartons === 0
                            ? "text-red-700"
                            : o.stockCartons <= 5
                              ? "text-amber-700"
                              : "text-green-800"
                        }`}
                      >
                        {o.stockCartons === 0
                          ? "نفد المخزون"
                          : `المتوفر: ${o.stockCartons} كرتون`}
                      </span>
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* جدول توزيع المقاسات */}
        <div className="mt-7 overflow-hidden rounded-2xl border border-sand-200 bg-white">
          <h2 className="border-b border-sand-200 bg-sand-100 px-4 py-3 font-extrabold text-ink-900">
            توزيع المقاسات داخل الكرتون ({option.pairsPerCarton} زوجاً)
          </h2>
          <table className="w-full text-center">
            <thead>
              <tr className="border-b border-sand-200 text-sm text-ink-500">
                <th scope="col" className="px-4 py-2.5 font-bold">المقاس</th>
                {option.sizeRun.map((r) => (
                  <th key={r.size} scope="col" className="px-2 py-2.5 font-extrabold text-ink-900">
                    {r.size}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="px-4 py-2.5 text-sm font-bold text-ink-500">
                  عدد الأزواج
                </th>
                {option.sizeRun.map((r) => (
                  <td key={r.size} className="px-2 py-2.5 font-bold">
                    {r.quantity}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* عدد الكراتين والإجمالي */}
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <div>
            <span id="cartons-label" className="mb-1.5 block text-sm font-extrabold text-ink-700">
              عدد الكراتين (الحد الأدنى 1)
            </span>
            <QuantityStepper
              value={cartons}
              max={Math.max(1, option.stockCartons)}
              onChange={(v) => {
                setCartons(v);
                setFeedback(null);
              }}
            />
          </div>
          <dl className="flex gap-8 rounded-2xl bg-sand-100 px-5 py-3">
            <div>
              <dt className="text-sm text-ink-500">إجمالي الأزواج</dt>
              <dd className="text-xl font-black text-ink-900">
                {formatNumber(totalPairs(option, cartons))} زوج
              </dd>
            </div>
            <div>
              <dt className="text-sm text-ink-500">إجمالي السعر</dt>
              <dd className="text-xl font-black text-brand-700">
                {formatPrice(lineTotal(option, cartons))}
              </dd>
            </div>
          </dl>
        </div>

        {alreadyInCart > 0 && (
          <p className="mt-3 text-sm font-semibold text-ink-500">
            لديك {alreadyInCart} كرتون من هذا الخيار في السلة حالياً.
          </p>
        )}
        {exceedsStock && !outOfStock && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 font-bold text-red-800">
            الكمية المطلوبة مع ما في السلة تتجاوز المخزون المتوفر ({option.stockCartons} كرتون).
          </p>
        )}

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock || exceedsStock}
          className="mt-6 w-full rounded-2xl bg-brand-600 px-6 py-4 text-lg font-black text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-sand-200 disabled:text-ink-500 sm:w-auto sm:min-w-72"
        >
          {outOfStock ? "غير متوفر حالياً" : "أضف إلى السلة"}
        </button>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mt-4 flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 font-bold ${
              feedback.type === "success"
                ? "bg-green-50 text-green-900"
                : "bg-red-50 text-red-800"
            }`}
          >
            {feedback.type === "success" && <CheckIcon className="h-5 w-5" />}
            <span>{feedback.message}</span>
            {feedback.type === "success" && (
              <Link href="/cart" className="font-black text-brand-700 underline">
                الذهاب إلى السلة
              </Link>
            )}
          </div>
        )}

        <p className="mt-5 text-sm leading-relaxed text-ink-500">
          خصم الكمية يُحسب على إجمالي كراتين الطلب: 5% عند 5 كراتين فأكثر،
          و10% عند 10 كراتين فأكثر، ويظهر في ملخص السلة.
        </p>
      </div>
    </div>
  );
}
