import type { Metadata } from "next";
import { categories } from "@/data/products";
import { ProductsExplorer } from "@/components/ProductsExplorer";
import { getVisibleProducts } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "المنتجات",
  description: "تصفح أحذية الجملة بالكراتين والدرازن مع فلترة حسب الفئة والعلامة واللون والسعر.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const initialCategory =
    category && (categories as string[]).includes(category) ? category : "";

  const products = await getVisibleProducts();
  return <ProductsExplorer products={products} initialCategory={initialCategory} />;
}
