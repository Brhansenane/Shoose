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
  /** ظاهر في المتجر (الافتراضي true) */
  active?: boolean;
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

/** طريقة دفع الطلب */
export type PaymentMethod = "whatsapp" | "cash-on-delivery";

/** حالة الطلب في لوحة الإدارة */
export type OrderStatus =
  | "new"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "جديد",
  confirmed: "تم التأكيد",
  preparing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

/** سطر منتج داخل طلب محفوظ (لقطة وقت الطلب) */
export type OrderItem = {
  productId: string;
  modelNumber: string;
  name: string;
  brand: string;
  color: string;
  category: string;
  cartonOptionId: string;
  cartonLabel: string;
  pairsPerCarton: number;
  cartons: number;
  pairs: number;
  pricePerPair: number;
  lineTotal: number;
};

/** طلب محفوظ في قاعدة البيانات */
export type Order = {
  id: string;
  orderNumber: string;
  customer: {
    businessName: string;
    contactName: string;
    phone: string;
    city: string;
    address: string;
    notes: string;
  };
  payment: PaymentMethod;
  status: OrderStatus;
  items: OrderItem[];
  totalCartons: number;
  totalPairs: number;
  subtotal: number;
  discountRate: number;
  discountAmount: number;
  grandTotal: number;
  createdAt: string;
  updatedAt: string;
};

/** إشعار يظهر لزوار المتجر (منتج جديد أو إعلان من الإدارة) */
export type StoreNotification = {
  id: string;
  title: string;
  message: string;
  href?: string;
  productId?: string;
  createdAt: string;
};
