import { NextResponse } from "next/server";
import { getNotifications } from "@/lib/store-data";

export const dynamic = "force-dynamic";

/** إشعارات المتجر الأحدث من وقت معين (لإظهار تنبيه المنتج الجديد) */
export async function GET(request: Request) {
  const since = new URL(request.url).searchParams.get("since") || undefined;
  const notifications = await getNotifications(since);
  return NextResponse.json({ notifications });
}
