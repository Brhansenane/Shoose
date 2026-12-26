"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AdminShell,
  adminInputClass,
  adminLabelClass,
} from "@/components/admin/AdminShell";
import { categories } from "@/data/products";
import { formatNumber, formatPrice } from "@/lib/pricing";
import type { CartonOption, Category, Product, SizeRun } from "@/lib/types";

type OptionDraft = {
  pairsPerCarton: number;
  pricePerPair: number;
  stockCartons: number;
  sizeRunText: string;
};

type ProductDraft = {
  id?: string;
  name: string;
  modelNumber: string;
  slug: string;
  brand: string;
  category: Category;
  color: string;
  description: string;
  imagesText: string;
  featured: boolean;
  active: boolean;
  options: OptionDraft[];
};

const DEFAULT_SIZE_RUNS: Record<string, string> = {
  رياضي: "41:2, 42:3, 43:3, 44:2, 45:2",
  رسمي: "41:2, 42:3, 43:3, 44:2, 45:2",
  كاجوال: "41:2, 42:3, 43:3, 44:2, 45:2",
  أطفال: "28:2, 29:2, 30:2, 31:2, 32:2, 33:2",
  نسائي: "36:2, 37:3, 38:3, 39:2, 40:2",
  صنادل: "40:2, 41:2, 42:2, 43:2, 44:2, 45:2",
};

const emptyDraft = (): ProductDraft => ({
  name: "",
  modelNumber: "",
  slug: "",
  brand: "",
  category: "رياضي",
  color: "",
  description: "",
  imagesText: "",
  featured: false,
  active: true,
  options: [
    { pairsPerCarton: 12, pricePerPair: 0, stockCartons: 0, sizeRunText: DEFAULT_SIZE_RUNS["رياضي"] },
  ],
});

function parseSizeRun(text: string, pairsPerCarton: number): SizeRun[] {
  const run = text
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [size, quantity] = part.split(":").map((v) => Number(v.trim()));
      return { size, quantity };
    })
    .filter((r) => r.size > 0 && r.quantity > 0);
  const total = run.reduce((sum, r) => sum + r.quantity, 0);
  if (run.length === 0 || total !== pairsPerCarton) {
    throw new Error(
      `توزيع المقاسات يجب أن يساوي ${pairsPerCarton} زوجاً (المجموع الحالي ${total}). مثال: 41:2, 42:3, 43:3, 44:2, 45:2`,
    );
  }
  return run;
}

function draftToProduct(draft: ProductDraft): Product {
  const slug =
    draft.slug.trim() ||
    `model-${draft.modelNumber.trim()}-${Math.random().toString(36).slice(2, 7)}`;
  const cartonOptions: CartonOption[] = draft.options.map((o, i) => ({
    id: `${draft.id ?? slug}-${o.pairsPerCarton}-${i}`,
    label: o.pairsPerCarton === 24 ? "درزنان (24 زوجاً)" : `درزن واحد (${o.pairsPerCarton} زوجاً)`,
    pairsPerCarton: o.pairsPerCarton,
    sizeRun: parseSizeRun(o.sizeRunText, o.pairsPerCarton),
    pricePerPair: Number(o.pricePerPair),
    stockCartons: Number(o.stockCartons),
  }));
  return {
    id: draft.id ?? "",
    slug,
    modelNumber: draft.modelNumber.trim(),
    name: draft.name.trim(),
    brand: draft.brand.trim(),
    category: draft.category,
    color: draft.color.trim(),
    images: draft.imagesText.split("\n").map((v) => v.trim()).filter(Boolean),
    description: draft.description.trim(),
    cartonOptions,
    minCartons: 1,
    featured: draft.featured,
    active: draft.active,
    createdAt: new Date().toISOString(),
  };
}

function productToDraft(product: Product): ProductDraft {
  return {
    id: product.id,
    name: product.name,
    modelNumber: product.modelNumber,
    slug: product.slug,
    brand: product.brand,
    category: product.category,
    color: product.color,
    description: product.description,
    imagesText: product.images.join("\n"),
    featured: Boolean(product.featured),
    active: product.active !== false,
    options: product.cartonOptions.map((o) => ({
      pairsPerCarton: o.pairsPerCarton,
      pricePerPair: o.pricePerPair,
      stockCartons: o.stockCartons,
      sizeRunText: o.sizeRun.map((r) => `${r.size}:${r.quantity}`).join(", "),
    })),
  };
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/products");
    const data = await res.json().catch(() => ({}));
    setProducts(data.products ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim();
    return q
      ? products.filter((p) =>
          `${p.name} ${p.modelNumber} ${p.brand} ${p.color} ${p.category}`.includes(q),
        )
      : products;
  }, [products, search]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setError("");
    setSaving(true);
    try {
      const product = draftToProduct(draft);
      if (!product.name || !product.modelNumber || product.images.length === 0) {
        throw new Error("الاسم ورقم الموديل وصورة واحدة على الأقل مطلوبة.");
      }
      const isNew = !draft.id;
      const res = await fetch("/api/admin/products", {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "تعذّر حفظ الصنف.");
      setDraft(null);
      setMessage(
        isNew
          ? `أُضيف الصنف «${product.name}» وأُرسل إشعار منتج جديد لزوار المتجر.`
          : `حُدّث الصنف «${product.name}».`,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر حفظ الصنف.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (product: Product) => {
    if (!window.confirm(`حذف الصنف «${product.name}» نهائياً من المتجر؟`)) return;
    const res = await fetch(`/api/admin/products?id=${product.id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((list) => list.filter((p) => p.id !== product.id));
      setMessage(`حُذف الصنف «${product.name}».`);
    }
  };

  const toggle = async (product: Product, patch: Partial<Product>) => {
    const res = await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...product, ...patch }),
    });
    if (res.ok) {
      setProducts((list) =>
        list.map((p) => (p.id === product.id ? { ...p, ...patch } : p)),
      );
    }
  };

  const setOption = (index: number, patch: Partial<OptionDraft>) =>
    setDraft((d) =>
      d
        ? { ...d, options: d.options.map((o, i) => (i === index ? { ...o, ...patch } : o)) }
        : d,
    );

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl font-black text-ink-900">الأصناف</h2>
          <p className="mt-2 text-ink-500">
            إضافة أصناف جديدة وتعديل الأسعار والمخزون وإخفاء أو حذف الأصناف.
            عند إضافة صنف جديد يصل زوار المتجر إشعار «منتج جديد».
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(emptyDraft());
            setError("");
          }}
          className="rounded-2xl bg-brand-600 px-6 py-3 font-black text-white transition-colors hover:bg-brand-700"
        >
          + إضافة صنف جديد
        </button>
      </div>

      {message && (
        <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 font-bold text-emerald-800">
          {message}
        </p>
      )}

      {draft && (
        <form
          onSubmit={save}
          className="mt-6 rounded-2xl border-2 border-brand-300 bg-white p-6 shadow-sm"
        >
          <h3 className="text-xl font-black text-ink-900">
            {draft.id ? `تعديل الصنف: ${draft.name}` : "صنف جديد"}
          </h3>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-name" className={adminLabelClass}>اسم المنتج *</label>
              <input id="p-name" required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={adminInputClass} placeholder="مثال: حذاء جري خفيف" />
            </div>
            <div>
              <label htmlFor="p-model" className={adminLabelClass}>رقم الموديل *</label>
              <input id="p-model" required value={draft.modelNumber} onChange={(e) => setDraft({ ...draft, modelNumber: e.target.value })} className={adminInputClass} placeholder="مثال: 615" />
            </div>
            <div>
              <label htmlFor="p-brand" className={adminLabelClass}>العلامة</label>
              <input id="p-brand" value={draft.brand} onChange={(e) => setDraft({ ...draft, brand: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label htmlFor="p-color" className={adminLabelClass}>اللون</label>
              <input id="p-color" value={draft.color} onChange={(e) => setDraft({ ...draft, color: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label htmlFor="p-category" className={adminLabelClass}>الفئة</label>
              <select
                id="p-category"
                value={draft.category}
                onChange={(e) => {
                  const category = e.target.value as Category;
                  setDraft({
                    ...draft,
                    category,
                    options: draft.options.map((o) =>
                      o.pairsPerCarton === 12
                        ? { ...o, sizeRunText: DEFAULT_SIZE_RUNS[category] }
                        : o,
                    ),
                  });
                }}
                className={adminInputClass}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="p-slug" className={adminLabelClass}>رابط المنتج (slug، اختياري)</label>
              <input id="p-slug" value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} className={adminInputClass} dir="ltr" placeholder="model-615" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="p-desc" className={adminLabelClass}>الوصف</label>
              <textarea id="p-desc" rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={adminInputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="p-images" className={adminLabelClass}>روابط الصور * (رابط في كل سطر)</label>
              <textarea id="p-images" required rows={2} value={draft.imagesText} onChange={(e) => setDraft({ ...draft, imagesText: e.target.value })} className={adminInputClass} dir="ltr" placeholder="https://…" />
            </div>
          </div>

          <h4 className="mt-6 font-black text-ink-900">خيارات الكراتين</h4>
          <div className="mt-3 space-y-3">
            {draft.options.map((option, i) => (
              <div key={i} className="grid gap-3 rounded-2xl bg-sand-50 p-4 sm:grid-cols-4">
                <div>
                  <label className={adminLabelClass}>أزواج الكرتون</label>
                  <select
                    value={option.pairsPerCarton}
                    onChange={(e) => {
                      const pairs = Number(e.target.value);
                      const base = DEFAULT_SIZE_RUNS[draft.category];
                      setOption(i, {
                        pairsPerCarton: pairs,
                        sizeRunText:
                          pairs === 24
                            ? base.split(",").map((part) => {
                                const [size, qty] = part.trim().split(":");
                                return `${size}:${Number(qty) * 2}`;
                              }).join(", ")
                            : base,
                      });
                    }}
                    className={adminInputClass}
                    aria-label="أزواج الكرتون"
                  >
                    <option value={12}>درزن (12 زوجاً)</option>
                    <option value={24}>درزنان (24 زوجاً)</option>
                  </select>
                </div>
                <div>
                  <label className={adminLabelClass}>سعر الزوج (ر.س)</label>
                  <input type="number" min={0} required value={option.pricePerPair} onChange={(e) => setOption(i, { pricePerPair: Number(e.target.value) })} className={adminInputClass} />
                </div>
                <div>
                  <label className={adminLabelClass}>المخزون (كرتون)</label>
                  <input type="number" min={0} required value={option.stockCartons} onChange={(e) => setOption(i, { stockCartons: Number(e.target.value) })} className={adminInputClass} />
                </div>
                <div>
                  <label className={adminLabelClass}>توزيع المقاسات</label>
                  <input value={option.sizeRunText} onChange={(e) => setOption(i, { sizeRunText: e.target.value })} className={adminInputClass} dir="ltr" aria-label="توزيع المقاسات داخل الكرتون" />
                </div>
                {draft.options.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, options: draft.options.filter((_, idx) => idx !== i) })}
                    className="justify-self-start font-extrabold text-red-700 hover:underline"
                  >
                    حذف هذا الخيار
                  </button>
                )}
              </div>
            ))}
          </div>
          {draft.options.length < 2 && (
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  options: [
                    ...draft.options,
                    { pairsPerCarton: 24, pricePerPair: 0, stockCartons: 0, sizeRunText: DEFAULT_SIZE_RUNS[draft.category].split(",").map((part) => { const [size, qty] = part.trim().split(":"); return `${size}:${Number(qty) * 2}`; }).join(", ") },
                  ],
                })
              }
              className="mt-3 font-extrabold text-brand-700 hover:underline"
            >
              + إضافة خيار درزنين
            </button>
          )}

          <div className="mt-5 flex flex-wrap gap-6">
            <label className="flex cursor-pointer items-center gap-2 font-extrabold text-ink-700">
              <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} className="h-5 w-5 accent-brand-600" />
              منتج مميز في الرئيسية
            </label>
            <label className="flex cursor-pointer items-center gap-2 font-extrabold text-ink-700">
              <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} className="h-5 w-5 accent-brand-600" />
              ظاهر في المتجر
            </label>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 font-bold text-red-700">{error}</p>
          )}

          <div className="mt-6 flex gap-3">
            <button type="submit" disabled={saving} className="rounded-2xl bg-brand-600 px-8 py-3 font-black text-white transition-colors hover:bg-brand-700 disabled:opacity-60">
              {saving ? "جارٍ الحفظ..." : draft.id ? "حفظ التعديلات" : "إضافة الصنف وإشعار الزوار"}
            </button>
            <button type="button" onClick={() => setDraft(null)} className="rounded-2xl bg-sand-100 px-6 py-3 font-extrabold text-ink-700 hover:bg-sand-200">
              إلغاء
            </button>
          </div>
        </form>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="ابحث باسم الصنف أو رقم الموديل أو العلامة"
        aria-label="بحث في الأصناف"
        className={`${adminInputClass} mt-6`}
      />

      <div className="mt-4 overflow-x-auto rounded-2xl border border-sand-200 bg-white shadow-sm">
        {loading ? (
          <div role="status" aria-label="جارٍ تحميل الأصناف" className="h-48 animate-pulse bg-sand-100" />
        ) : (
          <table className="w-full min-w-[760px] text-start">
            <thead>
              <tr className="border-b border-sand-200 text-sm text-ink-500">
                <th className="px-4 py-3 text-start font-extrabold">الصنف</th>
                <th className="px-4 py-3 text-start font-extrabold">الموديل</th>
                <th className="px-4 py-3 text-start font-extrabold">سعر الزوج</th>
                <th className="px-4 py-3 text-start font-extrabold">المخزون</th>
                <th className="px-4 py-3 text-start font-extrabold">الحالة</th>
                <th className="px-4 py-3 text-start font-extrabold">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const stock = product.cartonOptions.reduce((s, o) => s + o.stockCartons, 0);
                return (
                  <tr key={product.id} className="border-b border-sand-100 last:border-0">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-3">
                        <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                          <Image src={product.images[0]} alt="" fill sizes="64px" className="object-cover" />
                        </span>
                        <span>
                          <span className="block font-extrabold text-ink-900">{product.name}</span>
                          <span className="text-sm text-ink-500">
                            {product.brand} · {product.color} · {product.category}
                            {product.featured ? " · مميز" : ""}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 font-extrabold">{product.modelNumber}</td>
                    <td className="px-4 py-3 font-bold">
                      {product.cartonOptions.map((o) => formatPrice(o.pricePerPair)).join(" / ")}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-sm font-black ${stock === 0 ? "bg-red-50 text-red-700" : stock <= 5 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
                        {formatNumber(stock)} كرتون
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggle(product, { active: product.active === false })}
                        className="rounded-full bg-sand-100 px-3 py-1 text-sm font-extrabold text-ink-700 hover:bg-sand-200"
                        aria-label={`تبديل ظهور ${product.name} في المتجر`}
                      >
                        {product.active === false ? "مخفي — إظهار" : "ظاهر — إخفاء"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(productToDraft(product));
                            setError("");
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="rounded-xl bg-brand-50 px-4 py-2 font-extrabold text-brand-700 hover:bg-brand-100"
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(product)}
                          className="rounded-xl px-3 py-2 font-extrabold text-red-700 hover:bg-red-50"
                        >
                          حذف
                        </button>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}
