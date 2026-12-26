"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminShell, adminInputClass } from "@/components/admin/AdminShell";
import { formatNumber, formatPrice } from "@/lib/pricing";
import {
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from "@/lib/types";

const STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((r) => r.json())
      .then((d) => {
        setOrders(d.orders ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        if (statusFilter && o.status !== statusFilter) return false;
        const q = search.trim();
        if (
          q &&
          !`${o.orderNumber} ${o.customer.businessName} ${o.customer.contactName} ${o.customer.phone} ${o.customer.city}`.includes(q)
        )
          return false;
        return true;
      }),
    [orders, statusFilter, search],
  );

  const changeStatus = async (order: Order, status: OrderStatus) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, status }),
    });
    if (res.ok) {
      setOrders((list) =>
        list.map((o) => (o.id === order.id ? { ...o, status } : o)),
      );
      setMessage(`حُدّثت حالة الطلب ${order.orderNumber} إلى «${ORDER_STATUS_LABELS[status]}».`);
    }
  };

  const remove = async (order: Order) => {
    if (!window.confirm(`حذف الطلب ${order.orderNumber} نهائياً؟`)) return;
    const res = await fetch(`/api/admin/orders?id=${order.id}`, { method: "DELETE" });
    if (res.ok) {
      setOrders((list) => list.filter((o) => o.id !== order.id));
      setMessage(`حُذف الطلب ${order.orderNumber}.`);
    }
  };

  return (
    <AdminShell>
      <h2 className="text-3xl font-black text-ink-900">الطلبات</h2>
      <p className="mt-2 text-ink-500">
        كل طلبات المتجر (واتساب والدفع عند الاستلام) محفوظة هنا مع بيانات المنشأة والمنتجات.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث برقم الطلب أو المنشأة أو الجوال أو المدينة"
          aria-label="بحث في الطلبات"
          className={adminInputClass}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="تصفية حسب الحالة"
          className={adminInputClass}
        >
          <option value="">كل الحالات</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {message && (
        <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 font-bold text-emerald-800">
          {message}
        </p>
      )}

      <div className="mt-6 space-y-3">
        {loading ? (
          <div role="status" aria-label="جارٍ تحميل الطلبات" className="h-48 animate-pulse rounded-2xl bg-sand-100" />
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-sand-200 bg-white p-8 text-center font-bold text-ink-500">
            لا توجد طلبات مطابقة.
          </p>
        ) : (
          filtered.map((order) => (
            <article key={order.id} className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-ink-900">
                    {order.orderNumber} — {order.customer.businessName}
                  </h3>
                  <p className="text-sm text-ink-500">
                    {new Date(order.createdAt).toLocaleString("ar-SA")} · {order.customer.city} ·{" "}
                    {order.payment === "whatsapp" ? "عبر واتساب" : "الدفع عند الاستلام"} ·{" "}
                    {formatNumber(order.totalCartons)} كرتون ({formatNumber(order.totalPairs)} زوج)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-brand-700">
                    {formatPrice(order.grandTotal)}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
                    aria-label={`حالة الطلب ${order.orderNumber}`}
                    className="rounded-xl border border-sand-200 bg-white px-3 py-2 font-extrabold text-ink-900"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {ORDER_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setOpenId(openId === order.id ? null : order.id)}
                    className="rounded-xl bg-sand-100 px-4 py-2 font-extrabold text-ink-700 hover:bg-sand-200"
                    aria-expanded={openId === order.id}
                  >
                    {openId === order.id ? "إخفاء" : "التفاصيل"}
                  </button>
                </div>
              </div>

              {openId === order.id && (
                <div className="mt-4 grid gap-5 border-t border-dashed border-sand-200 pt-4 lg:grid-cols-2">
                  <div>
                    <h4 className="font-black text-ink-900">بيانات المنشأة</h4>
                    <ul className="mt-2 space-y-1 font-semibold text-ink-700">
                      <li>اسم المنشأة: {order.customer.businessName}</li>
                      <li>المسؤول: {order.customer.contactName}</li>
                      <li>
                        الجوال:{" "}
                        <a
                          href={`https://wa.me/966${order.customer.phone.replace(/^0/, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-extrabold text-brand-700 hover:text-brand-600"
                          dir="ltr"
                        >
                          {order.customer.phone}
                        </a>
                      </li>
                      <li>المدينة: {order.customer.city}</li>
                      <li>العنوان: {order.customer.address}</li>
                      {order.customer.notes && <li>ملاحظات: {order.customer.notes}</li>}
                    </ul>
                    <button
                      type="button"
                      onClick={() => remove(order)}
                      className="mt-4 rounded-xl px-3 py-2 font-extrabold text-red-700 hover:bg-red-50"
                    >
                      حذف الطلب
                    </button>
                  </div>
                  <div>
                    <h4 className="font-black text-ink-900">المنتجات</h4>
                    <ul className="mt-2 space-y-2">
                      {order.items.map((item, i) => (
                        <li key={i} className="flex items-start justify-between gap-3 font-semibold text-ink-700">
                          <span>
                            {item.name} (موديل {item.modelNumber}) — {item.color}
                            <span className="block text-sm text-ink-500">
                              {item.cartonLabel} × {item.cartons} كرتون ({formatNumber(item.pairs)} زوج)
                            </span>
                          </span>
                          <span className="font-extrabold">{formatPrice(item.lineTotal)}</span>
                        </li>
                      ))}
                    </ul>
                    <dl className="mt-3 space-y-1 border-t border-dashed border-sand-200 pt-3 font-semibold text-ink-700">
                      <div className="flex justify-between">
                        <dt>المجموع قبل الخصم</dt>
                        <dd>{formatPrice(order.subtotal)}</dd>
                      </div>
                      {order.discountAmount > 0 && (
                        <div className="flex justify-between">
                          <dt>خصم الكمية ({Math.round(order.discountRate * 100)}%)</dt>
                          <dd>−{formatPrice(order.discountAmount)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between text-lg font-black text-ink-900">
                        <dt>المجموع النهائي</dt>
                        <dd>{formatPrice(order.grandTotal)}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </AdminShell>
  );
}
