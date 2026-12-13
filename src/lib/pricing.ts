import { settings } from "@/config/settings";
import type { CartonOption, ResolvedCartItem } from "@/lib/types";

/**
 * حسابات الكراتين والأسعار والخصومات.
 * كلها دوال نقية (pure functions) قابلة للاختبار بمعزل عن الواجهة.
 */

/** سعر الكرتون الواحد = سعر الزوج × أزواج الكرتون */
export function cartonPrice(option: CartonOption): number {
  return option.pricePerPair * option.pairsPerCarton;
}

/** إجمالي الأزواج = الكراتين × أزواج الكرتون */
export function totalPairs(option: CartonOption, cartons: number): number {
  return option.pairsPerCarton * cartons;
}

/** إجمالي سطر واحد قبل الخصم */
export function lineTotal(option: CartonOption, cartons: number): number {
  return cartonPrice(option) * cartons;
}

/** نسبة خصم الكمية المستحقة حسب إجمالي كراتين الطلب (0 إن لم يستحق) */
export function discountRate(totalCartons: number): number {
  const tier = settings.quantityDiscounts.find(
    (d) => totalCartons >= d.minCartons,
  );
  return tier ? tier.rate : 0;
}

/** كم كرتوناً ينقص للوصول إلى شريحة الخصم التالية (null إن كان في الأعلى) */
export function cartonsToNextDiscount(totalCartons: number): {
  needed: number;
  rate: number;
} | null {
  const sorted = [...settings.quantityDiscounts].sort(
    (a, b) => a.minCartons - b.minCartons,
  );
  const next = sorted.find((d) => totalCartons < d.minCartons);
  if (!next) return null;
  return { needed: next.minCartons - totalCartons, rate: next.rate };
}

export type OrderTotals = {
  totalCartons: number;
  totalPairs: number;
  subtotal: number;
  discountRate: number;
  discountAmount: number;
  grandTotal: number;
};

/** ملخص طلب كامل من عناصر سلة محلولة */
export function orderTotals(lines: ResolvedCartItem[]): OrderTotals {
  const totalCartons = lines.reduce((sum, l) => sum + l.item.cartons, 0);
  const pairs = lines.reduce(
    (sum, l) => sum + totalPairs(l.option, l.item.cartons),
    0,
  );
  const subtotal = lines.reduce(
    (sum, l) => sum + lineTotal(l.option, l.item.cartons),
    0,
  );
  const rate = discountRate(totalCartons);
  const discountAmount = Math.round(subtotal * rate);
  return {
    totalCartons,
    totalPairs: pairs,
    subtotal,
    discountRate: rate,
    discountAmount,
    grandTotal: subtotal - discountAmount,
  };
}

/** هل الكمية المطلوبة ضمن المخزون؟ */
export function isWithinStock(option: CartonOption, cartons: number): boolean {
  return cartons >= 1 && cartons <= option.stockCartons;
}

/** تنسيق سعر بالأرقام الإنجليزية مع رمز العملة من الإعدادات */
export function formatPrice(amount: number): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ${settings.currency}`;
}

/** تنسيق عدد بالأرقام الإنجليزية مع فواصل آلاف */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}
