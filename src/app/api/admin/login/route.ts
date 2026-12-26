import { NextResponse } from "next/server";
import { ADMIN_COOKIE, checkAdminPassword, createSessionToken, isAdminAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { password } = (await request.json().catch(() => ({}))) as { password?: string };
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "لم تُضبط كلمة مرور الإدارة (ADMIN_PASSWORD) في متغيرات البيئة بعد." },
      { status: 503 },
    );
  }
  if (!password || !checkAdminPassword(password)) {
    return NextResponse.json({ error: "كلمة المرور غير صحيحة." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}

/** التحقق من جلسة الإدارة الحالية */
export async function GET() {
  const ok = await isAdminAuthenticated();
  return NextResponse.json({ ok }, { status: ok ? 200 : 401 });
}
