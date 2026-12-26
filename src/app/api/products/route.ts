import { NextResponse } from "next/server";
import { getVisibleProducts } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getVisibleProducts();
  return NextResponse.json({ products });
}
