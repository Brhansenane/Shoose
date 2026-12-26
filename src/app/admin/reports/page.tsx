"use client";

import { useEffect, useState } from "react";
import { AdminShell, StatCard } from "@/components/admin/AdminShell";
import { formatNumber, formatPrice } from "@/lib/pricing";
import type { Reports } from "@/lib/reports";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types";

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Reports | null>(null);

  useEffect(() => {
    fetch("/api/admin/reports")
      .then((r) => r.json())
      .then((d) => setReports(d.reports))
      .catch(() => {});
  }, []);

  const maxDaily = Math.max(1, ...(reports?.daily.map((d) => d.revenue) ?? [1]));

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl font-black text-ink-900">التقارير</h2>
          <p className="mt-2 text-ink-500">
            مبيعات آخر 14 يوماً، وأداء الفئات والأصناف، وحالة المخزون.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-2xl bg-ink-900 px-6 py-3 font-black text-white hover:bg-ink-700"
        >
          طباعة التقرير
        </button>
      </div>

      {!reports ? (
        <div role="status" aria-label="جارٍ تحميل التقارير" className="mt-6 h-64 animate-pulse rounded-2xl bg-sand-100" />
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="إجمالي المبيعات" value={formatPrice(reports.totals.revenue)} hint="بدون الطلبات الملغية" />
            <StatCard label="عدد الطلبات" value={formatNumber(reports.totals.orders)} hint={`${formatNumber(reports.totals.validOrders)} طلب ساري`} />
            <StatCard label="متوسط قيمة الطلب" value={formatPrice(reports.totals.averageOrder)} />
            <StatCard label="الكراتين / الأزواج" value={`${formatNumber(reports.totals.cartons)} / ${formatNumber(reports.totals.pairs)}`} />
          </div>

          <section className="mt-8 rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-black text-ink-900">المبيعات اليومية — آخر 14 يوماً</h3>
            <div className="mt-5 flex h-44 items-end gap-2" dir="ltr" role="img" aria-label="رسم بياني للمبيعات اليومية">
              {reports.daily.map((day) => (
                <div key={day.day} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-bold text-ink-500">
                    {day.revenue > 0 ? formatNumber(day.revenue) : ""}
                  </span>
                  <div
                    className="w-full rounded-t-lg bg-brand-500"
                    style={{ height: `${Math.max(3, (day.revenue / maxDaily) * 110)}px` }}
                    title={`${day.day}: ${formatPrice(day.revenue)} (${day.orders} طلب)`}
                  />
                  <span className="text-xs font-semibold text-ink-500">
                    {day.day.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
              <h3 className="text-lg font-black text-ink-900">المبيعات حسب الفئة</h3>
              {reports.byCategory.length === 0 ? (
                <p className="mt-4 text-ink-500">لا مبيعات بعد.</p>
              ) : (
                <table className="mt-4 w-full">
                  <thead>
                    <tr className="border-b border-sand-200 text-sm text-ink-500">
                      <th className="py-2 text-start font-extrabold">الفئة</th>
                      <th className="py-2 text-start font-extrabold">كراتين</th>
                      <th className="py-2 text-start font-extrabold">المبيعات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reports.byCategory.map((row) => (
                      <tr key={row.category} className="border-b border-sand-100 last:border-0">
                        <td className="py-2.5 font-extrabold text-ink-900">{row.category}</td>
                        <td className="py-2.5 font-bold">{formatNumber(row.cartons)}</td>
                        <td className="py-2.5 font-bold text-brand-700">{formatPrice(row.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <h3 className="mt-8 text-lg font-black text-ink-900">الطلبات حسب الحالة والدفع</h3>
              <ul className="mt-3 space-y-1.5 font-semibold text-ink-700">
                {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((status) => (
                  <li key={status} className="flex justify-between">
                    <span>{ORDER_STATUS_LABELS[status]}</span>
                    <span className="font-extrabold">{formatNumber(reports.byStatus[status] ?? 0)}</span>
                  </li>
                ))}
                <li className="flex justify-between border-t border-dashed border-sand-200 pt-2">
                  <span>عبر واتساب</span>
                  <span className="font-extrabold">{formatNumber(reports.byPayment["whatsapp"] ?? 0)}</span>
                </li>
                <li className="flex justify-between">
                  <span>الدفع عند الاستلام</span>
                  <span className="font-extrabold">{formatNumber(reports.byPayment["cash-on-delivery"] ?? 0)}</span>
                </li>
              </ul>
            </section>

            <section className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
              <h3 className="text-lg font-black text-ink-900">الأصناف الأكثر مبيعاً</h3>
              {reports.topProducts.length === 0 ? (
                <p className="mt-4 text-ink-500">لا مبيعات بعد.</p>
              ) : (
                <ol className="mt-4 space-y-2.5">
                  {reports.topProducts.map((row, i) => (
                    <li key={row.modelNumber + i} className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-ink-700">
                        <span className="ms-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 font-black text-brand-700">
                          {i + 1}
                        </span>
                        {row.name} <span className="text-sm text-ink-500">(موديل {row.modelNumber})</span>
                      </span>
                      <span className="text-sm font-extrabold text-ink-900">
                        {formatNumber(row.cartons)} كرتون · {formatPrice(row.revenue)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}

              <h3 className="mt-8 text-lg font-black text-ink-900">تنبيهات المخزون</h3>
              {reports.lowStock.length === 0 ? (
                <p className="mt-3 text-ink-500">المخزون جيد في كل الأصناف.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {reports.lowStock.map((item, i) => (
                    <li key={`${item.productId}-${i}`} className="flex items-center justify-between gap-3 font-semibold text-ink-700">
                      <span>
                        {item.name} <span className="text-sm text-ink-500">(موديل {item.modelNumber} · {item.label})</span>
                      </span>
                      <span className={`rounded-full px-3 py-1 text-sm font-black ${item.stockCartons === 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>
                        {item.stockCartons === 0 ? "نفد" : `${item.stockCartons} كرتون`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </AdminShell>
  );
}
