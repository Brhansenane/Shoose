"use client";

import { useEffect, useState } from "react";
import {
  AdminShell,
  adminInputClass,
  adminLabelClass,
} from "@/components/admin/AdminShell";
import type { StoreNotification } from "@/lib/types";

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<StoreNotification[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [href, setHref] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    fetch("/api/admin/notifications")
      .then((r) => r.json())
      .then((d) => setNotifications(d.notifications ?? []))
      .catch(() => {});
  }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, message, href: href || undefined }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setNotifications((list) => [data.notification, ...list]);
      setTitle("");
      setMessage("");
      setHref("");
      setFeedback("أُرسل الإشعار، وسيظهر لزوار المتجر في زيارتهم التالية أو خلال ثوانٍ إن كانوا يتصفحون الآن.");
    } else {
      setFeedback(data.error || "تعذّر إرسال الإشعار.");
    }
  };

  const remove = async (notification: StoreNotification) => {
    if (!window.confirm("حذف هذا الإشعار؟")) return;
    const res = await fetch(`/api/admin/notifications?id=${notification.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setNotifications((list) => list.filter((n) => n.id !== notification.id));
    }
  };

  return (
    <AdminShell>
      <h2 className="text-3xl font-black text-ink-900">الإشعارات</h2>
      <p className="mt-2 text-ink-500">
        عند إضافة صنف جديد يُرسل إشعار «منتج جديد» تلقائياً ويظهر للزوار في المتجر.
        ويمكنك أيضاً إرسال إشعار يدوي (عرض، خصم، تنبيه شحن...).
      </p>

      <form
        onSubmit={send}
        className="mt-6 rounded-2xl border border-sand-200 bg-white p-6 shadow-sm"
      >
        <h3 className="text-lg font-black text-ink-900">إشعار يدوي جديد</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="n-title" className={adminLabelClass}>العنوان *</label>
            <input id="n-title" required value={title} onChange={(e) => setTitle(e.target.value)} className={adminInputClass} placeholder="مثال: خصم 10% هذا الأسبوع" />
          </div>
          <div>
            <label htmlFor="n-href" className={adminLabelClass}>رابط عند الضغط (اختياري)</label>
            <input id="n-href" value={href} onChange={(e) => setHref(e.target.value)} className={adminInputClass} dir="ltr" placeholder="/products" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="n-message" className={adminLabelClass}>النص *</label>
            <textarea id="n-message" required rows={2} value={message} onChange={(e) => setMessage(e.target.value)} className={adminInputClass} placeholder="نص الإشعار الذي سيظهر للزائر" />
          </div>
        </div>
        {feedback && (
          <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 font-bold text-emerald-800">
            {feedback}
          </p>
        )}
        <button type="submit" className="mt-5 rounded-2xl bg-brand-600 px-8 py-3 font-black text-white transition-colors hover:bg-brand-700">
          إرسال الإشعار للزوار
        </button>
      </form>

      <section className="mt-8">
        <h3 className="text-lg font-black text-ink-900">الإشعارات المرسلة</h3>
        {notifications.length === 0 ? (
          <p className="mt-3 text-ink-500">لا توجد إشعارات بعد.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {notifications.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
                <span>
                  <span className="block font-black text-ink-900">{n.title}</span>
                  <span className="mt-0.5 block font-semibold text-ink-700">{n.message}</span>
                  <span className="mt-1 block text-sm text-ink-500">
                    {new Date(n.createdAt).toLocaleString("ar-SA")}
                    {n.href ? ` · ${n.href}` : ""}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => remove(n)}
                  className="shrink-0 rounded-xl px-3 py-2 font-extrabold text-red-700 hover:bg-red-50"
                >
                  حذف
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
