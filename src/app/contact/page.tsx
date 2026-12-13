"use client";

import { useState } from "react";
import { settings } from "@/config/settings";
import { CheckIcon, PhoneIcon } from "@/components/icons";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").replace(/[\s-]/g, "");
    const message = String(data.get("message") ?? "").trim();
    if (name.length < 2) return setError("أدخل الاسم.");
    if (!/^05\d{8}$/.test(phone))
      return setError("أدخل رقم جوال سعودي صحيح يبدأ بـ 05 ويتكون من 10 أرقام.");
    if (message.length < 5) return setError("اكتب رسالتك باختصار.");
    setError("");
    // لا يوجد باك إند حالياً: لا تُرسل أي بيانات فعلياً.
    setSent(true);
  };

  const inputClass =
    "w-full rounded-xl border border-sand-200 bg-white px-4 py-3 font-semibold text-ink-900 placeholder:font-normal placeholder:text-ink-500";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black text-ink-900">اتصل بنا</h1>
      <p className="mt-2 leading-relaxed text-ink-500">
        لطلبات الجملة الكبيرة أو الاستفسار عن توفر منتج أو كمية إضافية، راسلنا
        أو اتصل بنا مباشرة.
      </p>

      <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
        <section
          aria-label="بيانات التواصل"
          className="rounded-2xl border border-sand-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-black text-ink-900">بيانات التواصل</h2>
          <ul className="mt-5 space-y-4 text-ink-700">
            <li className="flex items-center gap-3">
              <PhoneIcon className="h-5 w-5 text-brand-600" />
              <span>
                الجوال:{" "}
                <a href={`tel:${settings.contact.phone.replace(/\s/g, "")}`} dir="ltr" className="font-extrabold text-ink-900">
                  {settings.contact.phone}
                </a>
              </span>
            </li>
            <li>
              البريد:{" "}
              <a href={`mailto:${settings.contact.email}`} className="font-extrabold text-ink-900">
                {settings.contact.email}
              </a>
            </li>
            <li>
              العنوان: {settings.contact.city} — {settings.contact.address}
            </li>
            <li>ساعات العمل: {settings.contact.hours}</li>
          </ul>
          <p className="mt-6 rounded-xl bg-brand-50 px-4 py-3 font-semibold leading-relaxed text-brand-900">
            تذكير: البيع بالجملة فقط، والحد الأدنى للطلب درزن واحد (12 زوجاً).
          </p>
        </section>

        <section
          aria-label="نموذج المراسلة"
          className="rounded-2xl border border-sand-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-black text-ink-900">أرسل رسالة</h2>
          {sent ? (
            <div role="status" className="animate-rise mt-5 rounded-xl bg-green-50 px-4 py-5 text-center">
              <CheckIcon className="mx-auto h-8 w-8 text-green-800" />
              <p className="mt-2 font-extrabold text-green-900">
                شكراً لتواصلك، سنرد عليك قريباً.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block font-extrabold text-ink-700">
                  الاسم
                </label>
                <input id="contact-name" name="name" autoComplete="name" className={inputClass} placeholder="اسمك أو اسم المنشأة" />
              </div>
              <div>
                <label htmlFor="contact-phone" className="mb-1.5 block font-extrabold text-ink-700">
                  رقم الجوال
                </label>
                <input id="contact-phone" name="phone" inputMode="tel" autoComplete="tel" dir="ltr" className={`${inputClass} text-end`} placeholder="05xxxxxxxx" />
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-1.5 block font-extrabold text-ink-700">
                  الرسالة
                </label>
                <textarea id="contact-message" name="message" rows={4} className={inputClass} placeholder="اكتب استفسارك عن المنتجات أو الكميات" />
              </div>
              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-bold text-red-800">
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-brand-600 px-6 py-3.5 font-black text-white transition-colors hover:bg-brand-700"
              >
                إرسال الرسالة
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
