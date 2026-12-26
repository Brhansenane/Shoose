import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteOrder, getOrders, updateOrderStatus } from "@/lib/store-data";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const unauthorized = () =>
  NextResponse.json({ error: "غير مصرّح. سجّل الدخول أولاً." }, { status: 401 });

export async function GET() {
  if (!(await isAdminAuthenticated())) return unauthorized();
  return NextResponse.json({ orders: await getOrders() });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const { id, status } = (await request.json()) as { id: string; status: OrderStatus };
  const order = await updateOrderStatus(id, status);
  if (!order) return NextResponse.json({ error: "الطلب غير موجود." }, { status: 404 });
  return NextResponse.json({ order });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const id = new URL(request.url).searchParams.get("id") || "";
  const ok = await deleteOrder(id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
