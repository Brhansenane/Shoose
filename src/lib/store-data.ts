import { randomUUID } from "node:crypto";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { products as seedProducts } from "@/data/products";
import { lineTotal, orderTotals } from "@/lib/pricing";
import type {
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ResolvedCartItem,
  StoreNotification,
} from "@/lib/types";
import type { CheckoutCustomer } from "@/lib/whatsapp";

/**
 * طبقة بيانات المتجر: MongoDB Atlas عند ربطها (MONGODB_URI)،
 * وإلا ذاكرة مؤقتة مبذورة بالمنتجات التجريبية حتى لا يتعطل الموقع.
 * المجموعات: products / orders / notifications
 */

type MemoryStore = {
  products: Product[];
  orders: Order[];
  notifications: StoreNotification[];
};

declare global {
  var __memoryStore: MemoryStore | undefined;
}

function memory(): MemoryStore {
  if (!globalThis.__memoryStore) {
    globalThis.__memoryStore = {
      products: structuredClone(seedProducts),
      orders: [],
      notifications: [],
    };
  }
  return globalThis.__memoryStore;
}

export { isDatabaseConfigured };

async function ensureSeeded() {
  const db = await getDb();
  if (!db) return null;
  const col = db.collection<Product>("products");
  const count = await col.countDocuments();
  if (count === 0) {
    await col.insertMany(structuredClone(seedProducts));
    await col.createIndex({ id: 1 }, { unique: true });
    await col.createIndex({ slug: 1 }, { unique: true });
    await db.collection("orders").createIndex({ orderNumber: 1 }, { unique: true });
  }
  return db;
}

const stripMongoId = <T extends object>(doc: T): T => {
  const { _id, ...rest } = doc as T & { _id?: unknown };
  void _id;
  return rest as T;
};

/* ---------------- المنتجات ---------------- */

export async function getAllProducts(): Promise<Product[]> {
  const db = await ensureSeeded();
  if (!db) return structuredClone(memory().products);
  const docs = await db.collection<Product>("products").find({}).toArray();
  return docs.map(stripMongoId);
}

export async function getVisibleProducts(): Promise<Product[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.active !== false);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const all = await getAllProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function createProduct(input: Product): Promise<Product> {
  const product: Product = {
    ...input,
    id: input.id || `p-${randomUUID().slice(0, 8)}`,
    createdAt: input.createdAt || new Date().toISOString(),
    active: input.active !== false,
  };
  const db = await ensureSeeded();
  if (!db) memory().products.unshift(product);
  else await db.collection<Product>("products").insertOne({ ...product });
  await createNotification({
    title: "منتج جديد في المتجر",
    message: `وصل حديثاً: ${product.name} (موديل ${product.modelNumber})`,
    href: `/products/${product.slug}`,
    productId: product.id,
  });
  return product;
}

export async function updateProduct(
  id: string,
  patch: Partial<Product>,
): Promise<Product | null> {
  const db = await ensureSeeded();
  if (!db) {
    const list = memory().products;
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch, id };
    return list[idx];
  }
  const col = db.collection<Product>("products");
  await col.updateOne({ id }, { $set: { ...patch, id } });
  const doc = await col.findOne({ id });
  return doc ? stripMongoId(doc) : null;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const db = await ensureSeeded();
  if (!db) {
    const list = memory().products;
    const before = list.length;
    memory().products = list.filter((p) => p.id !== id);
    return memory().products.length < before;
  }
  const res = await db.collection<Product>("products").deleteOne({ id });
  return res.deletedCount > 0;
}

/* ---------------- الطلبات ---------------- */

export type NewOrderInput = {
  customer: CheckoutCustomer;
  payment: PaymentMethod;
  items: { productId: string; cartonOptionId: string; cartons: number }[];
};

export type CreatedOrder = { order: Order; lines: ResolvedCartItem[] };

export async function createOrder(input: NewOrderInput): Promise<CreatedOrder> {
  const products = await getAllProducts();
  const lines: ResolvedCartItem[] = [];
  for (const item of input.items) {
    const product = products.find((p) => p.id === item.productId);
    const option = product?.cartonOptions.find((o) => o.id === item.cartonOptionId);
    if (!product || !option) throw new Error("منتج غير موجود في السلة.");
    if (item.cartons < 1 || item.cartons > option.stockCartons)
      throw new Error(`الكمية المطلوبة من «${product.name}» تتجاوز المخزون المتاح.`);
    lines.push({ item, product, option });
  }
  if (lines.length === 0) throw new Error("السلة فارغة.");

  const totals = orderTotals(lines);
  const now = new Date().toISOString();
  const order: Order = {
    id: randomUUID(),
    orderNumber: `WS-${Math.floor(100000 + Math.random() * 900000)}`,
    customer: input.customer,
    payment: input.payment,
    status: "new",
    items: lines.map(({ item, product, option }) => ({
      productId: product.id,
      modelNumber: product.modelNumber,
      name: product.name,
      brand: product.brand,
      color: product.color,
      category: product.category,
      cartonOptionId: option.id,
      cartonLabel: option.label,
      pairsPerCarton: option.pairsPerCarton,
      cartons: item.cartons,
      pairs: option.pairsPerCarton * item.cartons,
      pricePerPair: option.pricePerPair,
      lineTotal: lineTotal(option, item.cartons),
    })),
    totalCartons: totals.totalCartons,
    totalPairs: totals.totalPairs,
    subtotal: totals.subtotal,
    discountRate: totals.discountRate,
    discountAmount: totals.discountAmount,
    grandTotal: totals.grandTotal,
    createdAt: now,
    updatedAt: now,
  };

  const db = await ensureSeeded();
  if (!db) {
    memory().orders.unshift(order);
    for (const { item, product, option } of lines) {
      const target = memory().products.find((p) => p.id === product.id);
      const opt = target?.cartonOptions.find((o) => o.id === option.id);
      if (opt) opt.stockCartons -= item.cartons;
    }
  } else {
    await db.collection<Order>("orders").insertOne({ ...order });
    // إنقاص المخزون لكل خيار كرتون مطلوب
    for (const { item, product, option } of lines) {
      await db.collection<Product>("products").updateOne(
        { id: product.id, "cartonOptions.id": option.id },
        { $inc: { "cartonOptions.$.stockCartons": -item.cartons } },
      );
    }
  }
  return { order, lines };
}

export async function getOrders(): Promise<Order[]> {
  const db = await ensureSeeded();
  if (!db) return structuredClone(memory().orders);
  const docs = await db
    .collection<Order>("orders")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map(stripMongoId);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<Order | null> {
  const updatedAt = new Date().toISOString();
  const db = await ensureSeeded();
  if (!db) {
    const order = memory().orders.find((o) => o.id === id);
    if (!order) return null;
    order.status = status;
    order.updatedAt = updatedAt;
    return order;
  }
  const col = db.collection<Order>("orders");
  await col.updateOne({ id }, { $set: { status, updatedAt } });
  const doc = await col.findOne({ id });
  return doc ? stripMongoId(doc) : null;
}

export async function deleteOrder(id: string): Promise<boolean> {
  const db = await ensureSeeded();
  if (!db) {
    const before = memory().orders.length;
    memory().orders = memory().orders.filter((o) => o.id !== id);
    return memory().orders.length < before;
  }
  const res = await db.collection<Order>("orders").deleteOne({ id });
  return res.deletedCount > 0;
}

/* ---------------- الإشعارات ---------------- */

export async function createNotification(
  input: Omit<StoreNotification, "id" | "createdAt">,
): Promise<StoreNotification> {
  const notification: StoreNotification = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  const db = await ensureSeeded();
  if (!db) memory().notifications.unshift(notification);
  else await db.collection<StoreNotification>("notifications").insertOne({ ...notification });
  return notification;
}

export async function getNotifications(since?: string): Promise<StoreNotification[]> {
  const db = await ensureSeeded();
  let list: StoreNotification[];
  if (!db) list = structuredClone(memory().notifications);
  else {
    const docs = await db
      .collection<StoreNotification>("notifications")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    list = docs.map(stripMongoId);
  }
  return since ? list.filter((n) => n.createdAt > since) : list;
}

export async function deleteNotification(id: string): Promise<boolean> {
  const db = await ensureSeeded();
  if (!db) {
    const before = memory().notifications.length;
    memory().notifications = memory().notifications.filter((n) => n.id !== id);
    return memory().notifications.length < before;
  }
  const res = await db.collection<StoreNotification>("notifications").deleteOne({ id });
  return res.deletedCount > 0;
}
