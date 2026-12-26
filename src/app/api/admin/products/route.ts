import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  updateProduct,
} from "@/lib/store-data";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

const unauthorized = () =>
  NextResponse.json({ error: "غير مصرّح. سجّل الدخول أولاً." }, { status: 401 });

export async function GET() {
  if (!(await isAdminAuthenticated())) return unauthorized();
  return NextResponse.json({ products: await getAllProducts() });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const body = (await request.json()) as Product;
  if (!body.name || !body.modelNumber || !body.cartonOptions?.length) {
    return NextResponse.json({ error: "بيانات الصنف ناقصة." }, { status: 400 });
  }
  const product = await createProduct(body);
  return NextResponse.json({ product }, { status: 201 });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const body = (await request.json()) as Product;
  if (!body.id) return NextResponse.json({ error: "معرّف الصنف مفقود." }, { status: 400 });
  const product = await updateProduct(body.id, body);
  if (!product) return NextResponse.json({ error: "الصنف غير موجود." }, { status: 404 });
  return NextResponse.json({ product });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const id = new URL(request.url).searchParams.get("id") || "";
  const ok = await deleteProduct(id);
  return NextResponse.json({ ok }, { status: ok ? 200 : 404 });
}
