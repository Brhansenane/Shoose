import Link from "next/link";
import { BoxIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <BoxIcon className="h-10 w-10" />
      </span>
      <p className="mt-6 text-6xl font-black text-brand-600">404</p>
      <h1 className="mt-2 text-2xl font-black text-ink-900">
        الصفحة غير موجودة
      </h1>
      <p className="mt-3 leading-relaxed text-ink-500">
        ربما تغيّر رابط الصفحة أو لم يعد المنتج متوفراً. تصفح منتجات الجملة
        المتوفرة حالياً.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/products"
          className="rounded-xl bg-brand-600 px-7 py-3.5 font-extrabold text-white transition-colors hover:bg-brand-700"
        >
          تصفح المنتجات
        </Link>
        <Link
          href="/"
          className="rounded-xl border border-sand-200 bg-white px-7 py-3.5 font-extrabold text-ink-700 transition-colors hover:bg-sand-100"
        >
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}
