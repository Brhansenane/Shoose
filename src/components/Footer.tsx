import Link from "next/link";
import { categories } from "@/data/products";
import { settings } from "@/config/settings";
import { BoxIcon, PhoneIcon } from "./icons";

export function Footer() {
  return (
    <footer className="mt-16 bg-ink-900 text-sand-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
              <BoxIcon />
            </span>
            <span className="text-lg font-extrabold text-white">{settings.storeName}</span>
          </div>
          <p className="mt-4 leading-relaxed text-sand-200">
            متجر جملة مستقل للأحذية. نبيع بالكراتين والدرازن فقط، والحد الأدنى
            للطلب درزن واحد (12 زوجاً)، مع خصم 5% عند 5 كراتين و10% عند 10 كراتين.
          </p>
        </div>

        <nav aria-label="أقسام المتجر">
          <h2 className="font-extrabold text-white">الأقسام</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {categories.map((c) => (
              <li key={c}>
                <Link
                  href={`/products?category=${encodeURIComponent(c)}`}
                  className="text-sand-200 transition-colors hover:text-brand-300"
                >
                  أحذية {c}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-extrabold text-white">تواصل معنا</h2>
          <ul className="mt-4 space-y-2 text-sand-200">
            <li className="flex items-center gap-2">
              <PhoneIcon className="h-4 w-4 text-brand-300" />
              <span dir="ltr">{settings.contact.phone}</span>
            </li>
            <li>{settings.contact.email}</li>
            <li>
              {settings.contact.city} — {settings.contact.address}
            </li>
            <li>{settings.contact.hours}</li>
          </ul>
          <Link
            href="/contact"
            className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 font-bold text-white transition-colors hover:bg-brand-500"
          >
            صفحة اتصل بنا
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-sm text-sand-200">
        © {new Date().getFullYear()} {settings.storeName} — جميع الأسعار بالجملة وبال{settings.currencyName}
        {" · "}
        <Link href="/admin" className="font-bold hover:text-white">
          لوحة الإدارة
        </Link>
      </div>
    </footer>
  );
}
