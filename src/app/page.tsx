import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/products";
import { getVisibleProducts } from "@/lib/store-data";
import { settings } from "@/config/settings";
import { ProductCard } from "@/components/ProductCard";
import { BoxIcon, TagIcon, TruckIcon } from "@/components/icons";

const CATEGORY_IMAGES: Record<string, string> = {
  رياضي: "1542291026-7eec264c27ff",
  رسمي: "1449505278894-297fdb3edbc1",
  كاجوال: "1600185365483-26d7a4cc7519",
  أطفال: "1512374382149-233c42b6a83b",
  نسائي: "1543163521-1bf539c55dd2",
  صنادل: "1603487742131-4160ec999306",
};

const STEPS = [
  {
    title: "اختر المنتج ونوع الكرتون",
    text: "كل منتج يباع بدرزن (12 زوجاً) وبعضها بدرزنين (24 زوجاً)، مع جدول واضح لتوزيع المقاسات داخل الكرتون.",
  },
  {
    title: "حدد عدد الكراتين",
    text: "الحد الأدنى كرتون واحد. خصم 5% عند 5 كراتين فأكثر، و10% عند 10 كراتين فأكثر، ويُحسب تلقائياً في السلة.",
  },
  {
    title: "أرسل الطلب وسنؤكده",
    text: "عبّئ بيانات منشأتك واختر الإتمام عبر واتساب أو الدفع عند الاستلام، وسنتواصل معك لتأكيد الطلب وترتيب الشحن.",
  },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getVisibleProducts();
  const featured = products.filter((p) => p.featured);

  return (
    <div>
      {/* بانر ترحيبي */}
      <section className="bg-ink-900 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div className="animate-rise">
            <p className="inline-block rounded-full bg-brand-600 px-4 py-1.5 text-sm font-extrabold">
              بيع بالجملة فقط — لا بيع بالتجزئة
            </p>
            <h1 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
              أحذية بالجملة
              <span className="text-brand-400"> بالكراتين والدرازن</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-sand-200">
              الحد الأدنى للطلب درزن واحد (12 زوجاً)، أو كرتون درزنين (24 زوجاً)
              في المنتجات المتوفرة بهذا الخيار. أسعار واضحة للزوج والكرتون معاً،
              وتوزيع مقاسات متوازن داخل كل كرتون.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-xl bg-brand-600 px-7 py-3.5 text-lg font-extrabold text-white transition-colors hover:bg-brand-500"
              >
                تصفح المنتجات
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-white/30 px-7 py-3.5 text-lg font-bold text-white transition-colors hover:bg-white/10"
              >
                تواصل معنا
              </Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sand-200">
              <li className="flex items-center gap-2">
                <BoxIcon className="h-5 w-5 text-brand-400" /> حد أدنى درزن واحد
              </li>
              <li className="flex items-center gap-2">
                <TagIcon className="h-5 w-5 text-brand-400" /> خصم حتى 10% على الكميات
              </li>
              <li className="flex items-center gap-2">
                <TruckIcon className="h-5 w-5 text-brand-400" /> شحن لجميع المدن
              </li>
            </ul>
          </div>
          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-3xl lg:block">
            <Image
              src="https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80"
              alt="حذاء رياضي من تشكيلة متجر الجملة"
              fill
              priority
              sizes="50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* أقسام الفئات */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6" aria-labelledby="categories-title">
        <h2 id="categories-title" className="text-3xl font-black text-ink-900">
          أقسام المتجر
        </h2>
        <p className="mt-2 text-ink-500">اختر القسم لعرض منتجاته المتوفرة بالكراتين.</p>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <Link
              key={category}
              href={`/products?category=${encodeURIComponent(category)}`}
              className="group overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="relative block aspect-square overflow-hidden bg-sand-100">
                <Image
                  src={`https://images.unsplash.com/photo-${CATEGORY_IMAGES[category]}?auto=format&fit=crop&w=500&q=80`}
                  alt={`أحذية ${category}`}
                  fill
                  sizes="(max-width: 768px) 50vw, 16vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </span>
              <span className="block px-3 py-3 text-center font-extrabold text-ink-900 group-hover:text-brand-700">
                {category}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* منتجات مميزة */}
      <section className="bg-sand-100/60 py-14" aria-labelledby="featured-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="featured-title" className="text-3xl font-black text-ink-900">
                منتجات مميزة
              </h2>
              <p className="mt-2 text-ink-500">الأكثر طلباً لدى تجار الجملة هذا الموسم.</p>
            </div>
            <Link href="/products" className="font-extrabold text-brand-700 hover:text-brand-600">
              عرض كل المنتجات ←
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* طريقة الطلب */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6" aria-labelledby="how-title">
        <h2 id="how-title" className="text-center text-3xl font-black text-ink-900">
          طريقة الطلب في 3 خطوات
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-sand-200 bg-white p-6 shadow-sm"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-xl font-black text-white">
                {index + 1}
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-ink-900">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-500">{step.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-center text-ink-500">
          للطلبات الكبيرة أو الاستفسار عن توفر كميات إضافية، اتصل بنا على{" "}
          <span dir="ltr" className="font-bold text-ink-900">
            {settings.contact.phone}
          </span>
        </p>
      </section>
    </div>
  );
}
