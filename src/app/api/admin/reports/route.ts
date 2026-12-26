import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { buildReports } from "@/lib/reports";
import { getAllProducts, getOrders, isDatabaseConfigured } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "غير مصرّح." }, { status: 401 });
  }
  const [orders, products] = await Promise.all([getOrders(), getAllProducts()]);
  return NextResponse.json({ reports: buildReports(orders, products), databaseConnected: isDatabaseConfigured });
}
