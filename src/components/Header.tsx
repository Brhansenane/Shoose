"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { settings } from "@/config/settings";
import { cartCount, useCartHydrated, useCartStore } from "@/store/cart";
import { BoxIcon, CartIcon, CloseIcon, MenuIcon } from "./icons";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "المنتجات" },
  { href: "/contact", label: "اتصل بنا" },
];

export function Header() {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const [menuOpen, setMenuOpen] = useState(false);
  // السلة محفوظة في localStorage؛ نعرض العدد بعد التركيب لتجنب اختلاف الخادم/العميل
  const mounted = useCartHydrated();

  const count = mounted ? cartCount(items) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-sand-50/95 backdrop-blur">
      <div className="bg-ink-900 px-4 py-1.5 text-center text-sm font-semibold text-sand-50">
        البيع بالجملة فقط — الحد الأدنى للطلب درزن واحد (12 زوجاً)
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          className="rounded-lg p-2 text-ink-700 hover:bg-sand-100 lg:hidden"
          aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
            <BoxIcon />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-extrabold text-ink-900">
              {settings.storeName}
            </span>
            <span className="block text-xs font-semibold text-brand-700">
              {settings.storeTagline}
            </span>
          </span>
        </Link>

        <nav aria-label="التنقل الرئيسي" className="ms-8 hidden items-center gap-1 lg:flex">
          {NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`rounded-lg px-4 py-2 font-bold transition-colors ${
                pathname === link.href
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-700 hover:bg-sand-100 hover:text-ink-900"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/cart"
          className="relative ms-auto flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 font-bold text-white transition-colors hover:bg-brand-700"
          aria-label={`سلة التسوق، ${count} كرتون`}
        >
          <CartIcon className="h-5 w-5" />
          <span className="hidden sm:inline">السلة</span>
          {count > 0 && (
            <span className="absolute -top-2 -start-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-extrabold text-white ring-2 ring-sand-50">
              {count}
            </span>
          )}
        </Link>
      </div>

      {menuOpen && (
        <nav aria-label="قائمة الجوال" className="border-t border-sand-200 px-4 py-2 lg:hidden">
          {NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-2.5 font-bold text-ink-700 hover:bg-sand-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
