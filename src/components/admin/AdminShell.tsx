"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/admin", label: "نظرة عامة" },
  { href: "/admin/orders", label: "الطلبات" },
  { href: "/admin/products", label: "الأصناف" },
  { href: "/admin/reports", label: "التقارير" },
  { href: "/admin/notifications", label: "الإشعارات" },
];

/** هيكل لوحة الإدارة: قائمة جانبية + حماية تسجيل الدخول */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/admin/login")
      .then((res) => {
        if (res.ok) setReady(true);
        else router.replace("/admin-login");
      })
      .catch(() => router.replace("/admin-login"));
  }, [router]);

  const logout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.replace("/admin-login");
  };

  if (!ready) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div role="status" aria-label="جارٍ التحقق من الدخول" className="h-64 animate-pulse rounded-2xl bg-sand-100" />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-sm">
          <h1 className="px-2 text-xl font-black text-ink-900">لوحة الإدارة</h1>
          <p className="px-2 pb-3 text-sm text-ink-500">إدارة شاملة للمتجر</p>
          <nav aria-label="أقسام لوحة الإدارة" className="flex flex-wrap gap-1 lg:flex-col">
            {NAV.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-3 py-2.5 font-extrabold transition-colors ${
                    active
                      ? "bg-brand-600 text-white"
                      : "text-ink-700 hover:bg-sand-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 space-y-1 border-t border-sand-200 pt-3">
            <Link href="/" className="block rounded-xl px-3 py-2 font-bold text-ink-500 hover:bg-sand-100">
              عرض المتجر
            </Link>
            <button
              type="button"
              onClick={logout}
              className="block w-full rounded-xl px-3 py-2 text-start font-bold text-red-700 hover:bg-red-50"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}

export const adminInputClass =
  "w-full rounded-xl border border-sand-200 bg-white px-3 py-2.5 font-semibold text-ink-900 placeholder:font-normal placeholder:text-ink-500";
export const adminLabelClass = "mb-1.5 block text-sm font-extrabold text-ink-700";

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-extrabold text-ink-500">{label}</p>
      <p className="mt-1 text-3xl font-black text-ink-900">{value}</p>
      {hint && <p className="mt-1 text-sm text-ink-500">{hint}</p>}
    </div>
  );
}
