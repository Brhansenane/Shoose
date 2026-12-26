import { settings } from "@/config/settings";
import { formatNumber, totalPairs } from "@/lib/pricing";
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
 * بناء رسالة طلب واتساب بالنمط المطلوب: بيانات المنشأة، ثم كل منتج
 * برقم موديله وعلامته ولونه وعدد الكراتين والأزواج، دون أسعار أو ملخص.
 * دالة نقية قابلة للاختبار.
 */
export function buildWhatsAppOrderMessage(
  lines: ResolvedCartItem[],
  customer: CheckoutCustomer,
  orderNumber: string,
): string {
  const itemBlocks = lines.map(({ item, product, option }, index) =>
    [
      `${index + 1}) ${product.name}`,
      `   رقم الموديل: ${product.modelNumber}`,
      `   العلامة: ${product.brand} | اللون: ${product.color}`,
      `   عدد الكراتين: ${item.cartons} (${formatNumber(totalPairs(option, item.cartons))} زوجاً)`,
    ].join("\n"),
  );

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
    itemBlocks.join("\n\n"),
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
