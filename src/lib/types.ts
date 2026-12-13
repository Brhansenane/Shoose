/**
 * نموذج بيانات المتجر.
 * المنتج لا يُباع كزوج واحد، بل كوحدة بيع (كرتون/درزن).
 * صُمم هذا النموذج ليُستبدل مصدره لاحقاً بباك إند دون تغيير الواجهة.
 */

/** توزيع المقاسات داخل الكرتون */
export type SizeRun = {
  size: number;
  quantity: number;
};

export type CartonOption = {
  id: string;
  /** مثال: "درزن واحد (12 زوجاً)" */
  label: string;
  /** 12 أو 24 */
  pairsPerCarton: number;
  /** مجموع الكميات = pairsPerCarton */
  sizeRun: SizeRun[];
  /** سعر الزوج الواحد داخل الكرتون */
  pricePerPair: number;
  /** عدد الكراتين المتوفرة في المخزون */
  stockCartons: number;
};

export type Category = "رياضي" | "رسمي" | "كاجوال" | "أطفال" | "نسائي" | "صنادل";

export type Product = {
  id: string;
  slug: string;
  /** رقم الموديل كما يعرفه التجار، يظهر في طلب واتساب */
  modelNumber: string;
  name: string;
  brand: string;
  category: Category;
  color: string;
  images: string[];
  description: string;
  cartonOptions: CartonOption[];
  minCartons: 1;
  /** منتج مميز يظهر في الصفحة الرئيسية */
  featured?: boolean;
  /** تاريخ الإضافة (ISO) لاستخدامه في ترتيب "الأحدث" */
  createdAt: string;
};

export type CartItem = {
  productId: string;
  cartonOptionId: string;
  /** عدد الكراتين، لا يقل عن 1 */
  cartons: number;
};

/** عنصر سلة بعد ربطه بالمنتج وخيار الكرتون (للعرض والحساب) */
export type ResolvedCartItem = {
  item: CartItem;
  product: Product;
  option: CartonOption;
};
