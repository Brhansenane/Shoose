import {
  cartonsToNextDiscount,
  formatNumber,
  formatPrice,
  orderTotals,
} from "@/lib/pricing";
import type { ResolvedCartItem } from "@/lib/types";

/** ملخص الطلب: الكراتين والأزواج والمجموع والخصم */
export function OrderSummary({ lines }: { lines: ResolvedCartItem[] }) {
  const totals = orderTotals(lines);
  const next = cartonsToNextDiscount(totals.totalCartons);

  return (
    <section
      aria-label="ملخص الطلب"
      className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm"
    >
      <h2 className="text-lg font-extrabold text-ink-900">ملخص الطلب</h2>
      <dl className="mt-4 space-y-2.5">
        <div className="flex justify-between">
          <dt className="text-ink-500">إجمالي الكراتين</dt>
          <dd className="font-bold">{formatNumber(totals.totalCartons)} كرتون</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-500">إجمالي الأزواج</dt>
          <dd className="font-bold">{formatNumber(totals.totalPairs)} زوج</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-500">المجموع قبل الخصم</dt>
          <dd className="font-bold">{formatPrice(totals.subtotal)}</dd>
        </div>
        {totals.discountAmount > 0 && (
          <div className="flex justify-between text-green-800">
            <dt>خصم الكمية ({Math.round(totals.discountRate * 100)}%)</dt>
            <dd className="font-bold">−{formatPrice(totals.discountAmount)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-dashed border-sand-200 pt-3 text-lg">
          <dt className="font-extrabold text-ink-900">المجموع</dt>
          <dd className="font-black text-brand-700">
            {formatPrice(totals.grandTotal)}
          </dd>
        </div>
      </dl>

      {next && totals.totalCartons > 0 && (
        <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
          أضف {next.needed} {next.needed === 1 ? "كرتوناً" : "كراتين"} لتحصل على
          خصم {Math.round(next.rate * 100)}% على طلبك.
        </p>
      )}
      <p className="mt-3 text-sm text-ink-500">
        الأسعار لا تشمل الشحن، وسيؤكَّد الطلب هاتفياً قبل الشحن.
      </p>
    </section>
  );
}
