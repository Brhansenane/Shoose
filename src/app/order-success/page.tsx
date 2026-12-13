import type { Metadata } from "next";
import Link from "next/link";
import { settings } from "@/config/settings";
import { CheckIcon } from "@/components/icons";

export const metadata: Metadata = { title: "تم استلام الطلب" };

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;
  const orderNumber = order && /^WS-\d{6}$/.test(order) ? order : "WS-000000";

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="animate-rise rounded-3xl border border-sand-200 bg-white px-6 py-12 shadow-sm">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-800">
          <CheckIcon className="h-10 w-10" />
        </span>
        <h1 className="mt-6 text-3xl font-black text-ink-900">
          شكراً لك، تم استلام طلبك
        </h1>
        <p className="mt-3 leading-relaxed text-ink-500">
          رقم طلبك التجريبي هو{" "}
          <strong dir="ltr" className="text-lg font-black text-brand-700">
            {orderNumber}
          </strong>
          . سيتواصل معك فريق المبيعات خلال ساعات العمل لتأكيد الكميات وترتيب
          الشحن والدفع.
        </p>
        <p className="mt-2 text-ink-500">
          للاستفسار عن طلبك اتصل بنا على{" "}
          <span dir="ltr" className="font-bold text-ink-900">
            {settings.contact.phone}
          </span>
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="rounded-xl bg-brand-600 px-7 py-3.5 font-extrabold text-white transition-colors hover:bg-brand-700"
          >
            متابعة التسوق
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-sand-200 px-7 py-3.5 font-extrabold text-ink-700 transition-colors hover:bg-sand-100"
          >
            العودة للرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
