"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { StoreNotification } from "@/lib/types";

const STORAGE_KEY = "store-notifications-last-seen";

/**
 * إشعارات المتجر: عند إضافة صنف جديد (أو إشعار يدوي من الإدارة)
 * يظهر للزائر تنبيه «منتج جديد» أسفل الشاشة مع رابط المنتج.
 * يتحقق كل 30 ثانية، ويتذكر آخر إشعار رآه حتى لا يتكرر.
 */
export function NotificationToasts() {
  const pathname = usePathname();
  const [toasts, setToasts] = useState<StoreNotification[]>([]);
  const seenRef = useRef<string>("");

  const dismiss = useCallback((id: string) => {
    setToasts((list) => list.filter((n) => n.id !== id));
  }, []);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;

    const check = async () => {
      const lastSeen =
        localStorage.getItem(STORAGE_KEY) ||
        new Date(Date.now() - 7 * 86400000).toISOString();
      try {
        const res = await fetch(
          `/api/notifications?since=${encodeURIComponent(lastSeen)}`,
          { cache: "no-store" },
        );
        const data = (await res.json()) as { notifications: StoreNotification[] };
        const fresh = (data.notifications ?? []).filter(
          (n) => n.createdAt > seenRef.current,
        );
        if (fresh.length > 0) {
          seenRef.current = fresh[0].createdAt;
          localStorage.setItem(STORAGE_KEY, fresh[0].createdAt);
          setToasts((list) => [...fresh.slice(0, 3), ...list].slice(0, 3));
          for (const n of fresh.slice(0, 3)) {
            window.setTimeout(() => dismiss(n.id), 15000);
          }
        } else if (!localStorage.getItem(STORAGE_KEY)) {
          localStorage.setItem(STORAGE_KEY, new Date().toISOString());
        }
      } catch {
        // تجاهل أخطاء الشبكة، سيُعاد التحقق لاحقاً
      }
    };

    void check();
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [pathname, dismiss]);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 start-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((n) => (
        <div
          key={n.id}
          role="status"
          className="animate-rise rounded-2xl border border-brand-200 bg-white p-4 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-black text-brand-700">🔔 {n.title}</p>
            <button
              type="button"
              onClick={() => dismiss(n.id)}
              aria-label="إغلاق الإشعار"
              className="rounded-lg px-2 py-0.5 font-black text-ink-500 hover:bg-sand-100"
            >
              ×
            </button>
          </div>
          <p className="mt-1 font-semibold text-ink-700">{n.message}</p>
          {n.href && (
            <Link
              href={n.href}
              onClick={() => dismiss(n.id)}
              className="mt-2 inline-block rounded-xl bg-brand-600 px-4 py-2 text-sm font-black text-white hover:bg-brand-700"
            >
              عرض المنتج
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
