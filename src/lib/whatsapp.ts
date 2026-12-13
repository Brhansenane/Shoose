import { settings } from "@/config/settings";
import {
  formatNumber,
  formatPrice,
  lineTotal,
  orderTotals,
  totalPairs,
} from "@/lib/pricing";
import type { ResolvedCartItem } from "@/lib/types";

/** بيانات المنشأة كما أدخلها المستخدم في نموذج إتمام الطلب */
export type CheckoutCustomer = {
  businessName: string;
  contactName: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
};

/**
 * بناء رسالة طلب واتساب كاملة: بيانات المنشأة + كل منتج برقم موديله
 * ونوع الكرتون وعدد الكراتين والأزواج والسعر + ملخص الطلب والخصم.
 * دالة نقية قابلة للاختبار.
 */
export function buildWhatsAppOrderMessage(
  lines: ResolvedCartItem[],
  customer: CheckoutCustomer,
  orderNumber: string,
): string {
  const totals = orderTotals(lines);

  const itemLines = lines.flatMap(({ item, product, option }, index) => [
    `${index + 1}) ${product.name}`,
    `   رقم الموديل: ${product.modelNumber}`,
    `   العلامة: ${product.brand} | اللون: ${product.color}`,
    `   نوع الكرتون: ${option.label}`,
    `   عدد الكراتين: ${item.cartons} (${formatNumber(totalPairs(option, item.cartons))} زوجاً)`,
    `   سعر الزوج: ${formatPrice(option.pricePerPair)} | سعر الكرتون: ${formatPrice(option.pricePerPair * option.pairsPerCarton)}`,
    `   إجمالي المنتج: ${formatPrice(lineTotal(option, item.cartons))}`,
  ]);

  const summaryLines = [
    `إجمالي الكراتين: ${formatNumber(totals.totalCartons)} كرتون`,
    `إجمالي الأزواج: ${formatNumber(totals.totalPairs)} زوج`,
    `المجموع قبل الخصم: ${formatPrice(totals.subtotal)}`,
    ...(totals.discountAmount > 0
      ? [
          `خصم الكمية (${Math.round(totals.discountRate * 100)}%): −${formatPrice(totals.discountAmount)}`,
        ]
      : []),
    `المجموع النهائي: ${formatPrice(totals.grandTotal)}`,
  ];

  return [
    `طلب جديد من متجر ${settings.storeName}`,
    `رقم الطلب: ${orderNumber}`,
    "",
    "بيانات المنشأة:",
    `اسم المنشأة: ${customer.businessName}`,
    `اسم المسؤول: ${customer.contactName}`,
    `رقم الجوال: ${customer.phone}`,
    `المدينة: ${customer.city}`,
    `العنوان: ${customer.address}`,
    ...(customer.notes.trim() ? [`ملاحظات: ${customer.notes.trim()}`] : []),
    "",
    "المنتجات المطلوبة:",
    ...itemLines,
    "",
    "ملخص الطلب:",
    ...summaryLines,
    "",
    "طريقة الدفع: عبر واتساب (يُتفق على الدفع والشحن في المحادثة)",
  ].join("\n");
}

/** رابط واتساب المتجر مع الرسالة جاهزة للإرسال */
export function buildWhatsAppOrderUrl(
  lines: ResolvedCartItem[],
  customer: CheckoutCustomer,
  orderNumber: string,
): string {
  const message = buildWhatsAppOrderMessage(lines, customer, orderNumber);
  const number = settings.contact.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
