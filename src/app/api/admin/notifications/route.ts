import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  createNotification,
  deleteNotification,
  getNotifications,
} from "@/lib/store-data";

export const dynamic = "force-dynamic";

const unauthorized = () =>
  NextResponse.json({ error: "غير مصرّح. سجّل الدخول أولاً." }, { status: 401 });

export async function GET() {
  if (!(await isAdminAuthenticated())) return unauthorized();
  return NextResponse.json({ notifications: await getNotifications() });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const body = (await request.json()) as { title: string; message: string; href?: string };
  if (!body.title || !body.message) {
    return NextResponse.json({ error: "العنوان والنص مطلوبان." }, { status: 400 });
  }
  const notification = await createNotification(body);
  return NextResponse.json({ notification }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const id = new URL(request.url).searchParams.get("id") || "";
  const ok = await deleteNotification(id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
