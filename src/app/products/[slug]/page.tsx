import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getVisibleProducts } from "@/lib/store-data";

export const dynamic = "force-dynamic";
import { ProductCard } from "@/components/ProductCard";
import { ProductPurchase } from "@/components/ProductPurchase";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "منتج غير موجود" };
  return {
    title: product.name,
    description: `${product.description} يباع بالكرتون، الحد الأدنى درزن واحد (12 زوجاً).`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.active === false) notFound();

  const related = (await getVisibleProducts())
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav aria-label="مسار التنقل" className="mb-6 text-sm font-semibold text-ink-500">
        <Link href="/" className="hover:text-brand-700">الرئيسية</Link>
        <span aria-hidden="true"> / </span>
        <Link href="/products" className="hover:text-brand-700">المنتجات</Link>
        <span aria-hidden="true"> / </span>
        <span className="text-ink-900">{product.name}</span>
      </nav>

      <ProductPurchase product={product} />

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mt-16">
          <h2 id="related-title" className="text-2xl font-black text-ink-900">
            منتجات مشابهة من قسم {product.category}
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
