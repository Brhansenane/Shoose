import { NextResponse } from "next/server";
import { createOrder, type NewOrderInput } from "@/lib/store-data";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

/** إنشاء طلب وحفظه في قاعدة البيانات (واتساب أو دفع عند الاستلام) */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as NewOrderInput;
    if (!body?.customer?.businessName || !body?.items?.length) {
      return NextResponse.json({ error: "بيانات الطلب ناقصة." }, { status: 400 });
    }
    const { order, lines } = await createOrder(body);
    const whatsappUrl =
      body.payment === "whatsapp"
        ? buildWhatsAppOrderUrl(lines, body.customer, order.orderNumber)
        : null;
    return NextResponse.json({ orderNumber: order.orderNumber, whatsappUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذّر إنشاء الطلب.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
