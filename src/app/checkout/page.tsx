"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { resolveCartItems, useCartHydrated, useCartStore } from "@/store/cart";
import { formatNumber, formatPrice, lineTotal, totalPairs } from "@/lib/pricing";
import { useCatalogStore } from "@/store/catalog";
import { EmptyState } from "@/components/EmptyState";
import { OrderSummary } from "@/components/OrderSummary";
import { CartIcon } from "@/components/icons";

type FormValues = {
  businessName: string;
  contactName: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
  payment: "whatsapp" | "cash-on-delivery";
};

const INITIAL: FormValues = {
  businessName: "",
  contactName: "",
  phone: "",
  city: "",
  address: "",
  notes: "",
  payment: "whatsapp",
};

function validate(values: FormValues): Partial<Record<keyof FormValues, string>> {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (values.businessName.trim().length < 2)
    errors.businessName = "أدخل اسم المنشأة.";
  if (values.contactName.trim().length < 2)
    errors.contactName = "أدخل اسم المسؤول عن الطلب.";
  if (!/^05\d{8}$/.test(values.phone.replace(/[\s-]/g, "")))
    errors.phone = "أدخل رقم جوال سعودي صحيح يبدأ بـ 05 ويتكون من 10 أرقام.";
  if (values.city.trim().length < 2) errors.city = "أدخل المدينة.";
  if (values.address.trim().length < 5)
    errors.address = "أدخل عنوان المنشأة أو المستودع بالتفصيل.";
  return errors;
}

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-white px-4 py-3 font-semibold text-ink-900 placeholder:font-normal placeholder:text-ink-500 ${
    hasError ? "border-red-500" : "border-sand-200"
  }`;

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const mounted = useCartHydrated();
  const [values, setValues] = useState<FormValues>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const catalog = useCatalogStore((s) => s.products);
  const catalogLoaded = useCatalogStore((s) => s.loaded);
  const loadCatalog = useCatalogStore((s) => s.load);
  useEffect(() => { void loadCatalog(); }, [loadCatalog]);


  const lines = resolveCartItems(items, catalog);
  const set = (patch: Partial<FormValues>) => setValues((v) => ({ ...v, ...patch }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      // حفظ الطلب في قاعدة البيانات أولاً (واتساب والدفع عند الاستلام معاً)،
      // ثم التحويل إلى واتساب أو صفحة النجاح برقم الطلب الحقيقي.
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            businessName: values.businessName,
            contactName: values.contactName,
            phone: values.phone,
            city: values.city,
            address: values.address,
            notes: values.notes,
          },
          payment: values.payment,
          items: items.map((i) => ({
            productId: i.productId,
            cartonOptionId: i.cartonOptionId,
            cartons: i.cartons,
          })),
        }),
      });
      const data = (await res.json()) as {
        orderNumber?: string;
        whatsappUrl?: string | null;
        error?: string;
      };
      if (!res.ok || !data.orderNumber) {
        throw new Error(data.error || "تعذّر إرسال الطلب، حاول مرة أخرى.");
      }
      clear();
      if (data.whatsappUrl) {
        window.location.href = data.whatsappUrl;
        return;
      }
      router.push(`/order-success?order=${data.orderNumber}`);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "تعذّر إرسال الطلب، حاول مرة أخرى.",
      );
      setSubmitting(false);
    }
  };

  const field = (
    name: keyof FormValues,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label htmlFor={`checkout-${name}`} className="mb-1.5 block font-extrabold text-ink-700">
        {label} <span aria-hidden="true" className="text-red-700">*</span>
      </label>
      <input
        id={`checkout-${name}`}
        value={values[name] as string}
        onChange={(e) => set({ [name]: e.target.value } as Partial<FormValues>)}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `checkout-${name}-error` : undefined}
        className={inputClass(Boolean(errors[name]))}
        {...props}
      />
      {errors[name] && (
        <p id={`checkout-${name}-error`} role="alert" className="mt-1.5 text-sm font-bold text-red-700">
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black text-ink-900">إتمام الطلب</h1>
      <p className="mt-2 text-ink-500">
        عبّئ بيانات المنشأة، وسيتواصل معك فريق المبيعات لتأكيد الطلب قبل الشحن.
      </p>

      <div className="mt-8">
        {!mounted || !catalogLoaded ? (
          <div role="status" aria-label="جارٍ التحميل" className="h-64 animate-pulse rounded-2xl bg-sand-100" />
        ) : lines.length === 0 ? (
          <EmptyState
            title="لا يوجد ما يمكن إتمام طلبه"
            description="سلتك فارغة. أضف كرتوناً واحداً على الأقل من المنتجات ثم عد إلى هنا."
            actionLabel="تصفح المنتجات"
            actionHref="/products"
            icon={<CartIcon className="h-8 w-8" />}
          />
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-8 rounded-2xl border border-sand-200 bg-white p-6 shadow-sm"
            >
              <fieldset>
                <legend className="text-xl font-black text-ink-900">بيانات المنشأة</legend>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {field("businessName", "اسم المنشأة", { placeholder: "مثال: مؤسسة النور للأحذية", autoComplete: "organization" })}
                  {field("contactName", "اسم المسؤول", { placeholder: "الاسم الكامل", autoComplete: "name" })}
                  {field("phone", "رقم الجوال", { placeholder: "05xxxxxxxx", inputMode: "tel", autoComplete: "tel", dir: "ltr", className: `${inputClass(Boolean(errors.phone))} text-end` })}
                  {field("city", "المدينة", { placeholder: "مثال: الرياض", autoComplete: "address-level2" })}
                  <div className="sm:col-span-2">
                    {field("address", "العنوان", { placeholder: "الحي، الشارع، رقم المستودع أو المحل", autoComplete: "street-address" })}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-notes" className="mb-1.5 block font-extrabold text-ink-700">
                      ملاحظات (اختياري)
                    </label>
                    <textarea
                      id="checkout-notes"
                      value={values.notes}
                      onChange={(e) => set({ notes: e.target.value })}
                      rows={3}
                      placeholder="أي تفاصيل إضافية عن الطلب أو الشحن"
                      className={inputClass(false)}
                    />
                  </div>
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xl font-black text-ink-900">طريقة الدفع</legend>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      {
                        value: "whatsapp",
                        title: "الإتمام عبر واتساب",
                        text: "سيتم تحويلك مباشرة إلى واتساب المتجر مع رسالة جاهزة فيها منتجاتك وبيانات منشأتك، ويُتفق على الدفع والشحن في المحادثة.",
                      },
                      {
                        value: "cash-on-delivery",
                        title: "الدفع عند الاستلام",
                        text: "ادفع عند استلام الكراتين في مدينتك.",
                      },
                    ] as const
                  ).map((method) => (
                    <label
                      key={method.value}
                      className={`cursor-pointer rounded-2xl border-2 p-4 transition-colors ${
                        values.payment === method.value
                          ? "border-brand-600 bg-brand-50"
                          : "border-sand-200 hover:border-brand-300"
                      }`}
                    >
                      <span className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="payment"
                          value={method.value}
                          checked={values.payment === method.value}
                          onChange={() => set({ payment: method.value })}
                          className="mt-1.5 h-4 w-4 accent-brand-600"
                        />
                        <span>
                          <span className="block font-extrabold text-ink-900">{method.title}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-ink-500">
                            {method.text}
                          </span>
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-brand-600 px-6 py-4 text-lg font-black text-white transition-colors hover:bg-brand-700 disabled:cursor-wait disabled:opacity-60"
              >
                {submitting
                  ? "جارٍ إرسال الطلب..."
                  : values.payment === "whatsapp"
                    ? "إتمام الطلب عبر واتساب"
                    : "تأكيد الطلب — الدفع عند الاستلام"}
              </button>
              {submitError && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-center font-bold text-red-700">
                  {submitError}
                </p>
              )}
              <p className="text-center text-sm text-ink-500">
                بالضغط على زر الإتمام فأنت توافق على التواصل معك لتأكيد الكميات والشحن.
                {values.payment === "whatsapp" &&
                  " ستُفتح محادثة واتساب فيها تفاصيل طلبك جاهزة للإرسال."}
              </p>
            </form>

            <div className="space-y-4 lg:sticky lg:top-32">
              <section aria-label="عناصر الطلب" className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
                <h2 className="font-extrabold text-ink-900">عناصر الطلب</h2>
                <ul className="mt-4 space-y-3">
                  {lines.map(({ item, product, option }) => (
                    <li
                      key={`${item.productId}-${item.cartonOptionId}`}
                      className="flex items-start justify-between gap-3 border-b border-dashed border-sand-200 pb-3 last:border-0 last:pb-0"
                    >
                      <span>
                        <span className="block font-bold text-ink-900">{product.name}</span>
                        <span className="block text-sm text-ink-500">
                          {option.label} × {item.cartons} كرتون (
                          {formatNumber(totalPairs(option, item.cartons))} زوج)
                        </span>
                      </span>
                      <span className="font-extrabold text-brand-700">
                        {formatPrice(lineTotal(option, item.cartons))}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link href="/cart" className="mt-4 inline-block font-bold text-brand-700 hover:text-brand-600">
                  تعديل السلة
                </Link>
              </section>
              <OrderSummary lines={lines} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
