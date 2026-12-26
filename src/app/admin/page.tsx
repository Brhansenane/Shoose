"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminShell, StatCard } from "@/components/admin/AdminShell";
import { formatNumber, formatPrice } from "@/lib/pricing";
import type { Reports } from "@/lib/reports";
import { ORDER_STATUS_LABELS, type Order } from "@/lib/types";

export default function AdminOverviewPage() {
  const [reports, setReports] = useState<Reports | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [databaseConnected, setDatabaseConnected] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/admin/reports")
      .then((r) => r.json())
      .then((d) => {
        setReports(d.reports);
        setDatabaseConnected(d.databaseConnected);
      })
      .catch(() => {});
    fetch("/api/admin/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .catch(() => {});
  }, []);

  const newOrders = orders.filter((o) => o.status === "new").length;

  return (
    <AdminShell>
      <h2 className="text-3xl font-black text-ink-900">نظرة عامة</h2>
      {databaseConnected === false && (
        <p role="alert" className="mt-4 rounded-2xl bg-amber-50 px-5 py-4 font-bold text-amber-800">
          تنبيه: قاعدة البيانات غير مرتبطة بعد (MONGODB_URI غير موجود)، فالبيانات الحالية
          مؤقتة ولا تُحفظ بعد إعادة النشر. اربط MongoDB Atlas بالمشروع من Vercel لتفعيل الحفظ الدائم.
        </p>
      )}
      {databaseConnected && (
        <p className="mt-4 rounded-2xl bg-emerald-50 px-5 py-3 font-bold text-emerald-800">
          قاعدة البيانات مرتبطة — الطلبات والأصناف تُحفظ في MongoDB.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="إجمالي المبيعات" value={reports ? formatPrice(reports.totals.revenue) : "…"} hint="بدون الطلبات الملغية" />
        <StatCard label="الطلبات" value={reports ? formatNumber(reports.totals.orders) : "…"} hint={`${formatNumber(newOrders)} طلب جديد بانتظار التأكيد`} />
        <StatCard label="الكراتين المباعة" value={reports ? formatNumber(reports.totals.cartons) : "…"} hint={reports ? `${formatNumber(reports.totals.pairs)} زوج` : undefined} />
        <StatCard label="الأصناف" value={reports ? formatNumber(reports.totals.products) : "…"} hint={reports ? `متوسط قيمة الطلب ${formatPrice(reports.totals.averageOrder)}` : undefined} />
      </div>

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-ink-900">أحدث الطلبات</h3>
            <Link href="/admin/orders" className="font-bold text-brand-700 hover:text-brand-600">
              كل الطلبات
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-4 text-ink-500">لا توجد طلبات بعد. ستظهر هنا فور وصول أول طلب من المتجر.</p>
          ) : (
            <ul className="mt-4 divide-y divide-sand-200">
              {orders.slice(0, 6).map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 py-3">
                  <span>
                    <span className="block font-extrabold text-ink-900">
                      {order.orderNumber} — {order.customer.businessName}
                    </span>
                    <span className="text-sm text-ink-500">
                      {order.customer.city} · {formatNumber(order.totalCartons)} كرتون ·{" "}
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </span>
                  <span className="font-black text-brand-700">{formatPrice(order.grandTotal)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-black text-ink-900">مخزون منخفض</h3>
            <Link href="/admin/products" className="font-bold text-brand-700 hover:text-brand-600">
              إدارة الأصناف
            </Link>
          </div>
          {!reports || reports.lowStock.length === 0 ? (
            <p className="mt-4 text-ink-500">لا توجد أصناف قاربت على النفاد (5 كراتين أو أقل).</p>
          ) : (
            <ul className="mt-4 divide-y divide-sand-200">
              {reports.lowStock.slice(0, 8).map((item, i) => (
                <li key={`${item.productId}-${i}`} className="flex items-center justify-between gap-3 py-3">
                  <span>
                    <span className="block font-extrabold text-ink-900">{item.name}</span>
                    <span className="text-sm text-ink-500">
                      موديل {item.modelNumber} · {item.label}
                    </span>
                  </span>
                  <span className={`rounded-full px-3 py-1 text-sm font-black ${item.stockCartons === 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>
                    {item.stockCartons} كرتون
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
