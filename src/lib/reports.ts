import type { Order, Product } from "@/lib/types";

/** تجميع تقارير المبيعات والمخزون من الطلبات والمنتجات (دوال نقية) */
export function buildReports(orders: Order[], products: Product[]) {
  const valid = orders.filter((o) => o.status !== "cancelled");
  const revenue = valid.reduce((sum, o) => sum + o.grandTotal, 0);
  const cartons = valid.reduce((sum, o) => sum + o.totalCartons, 0);
  const pairs = valid.reduce((sum, o) => sum + o.totalPairs, 0);

  const byDay = new Map<string, { orders: number; revenue: number }>();
  for (let i = 13; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    byDay.set(day, { orders: 0, revenue: 0 });
  }
  for (const order of valid) {
    const day = order.createdAt.slice(0, 10);
    const entry = byDay.get(day);
    if (entry) {
      entry.orders += 1;
      entry.revenue += order.grandTotal;
    }
  }

  const byCategory = new Map<string, { cartons: number; revenue: number }>();
  const byProduct = new Map<string, { name: string; modelNumber: string; cartons: number; revenue: number }>();
  for (const order of valid) {
    for (const item of order.items) {
      const cat = byCategory.get(item.category) ?? { cartons: 0, revenue: 0 };
      cat.cartons += item.cartons;
      cat.revenue += item.lineTotal;
      byCategory.set(item.category, cat);
      const prod = byProduct.get(item.productId) ?? {
        name: item.name,
        modelNumber: item.modelNumber,
        cartons: 0,
        revenue: 0,
      };
      prod.cartons += item.cartons;
      prod.revenue += item.lineTotal;
      byProduct.set(item.productId, prod);
    }
  }

  const byStatus = new Map<string, number>();
  const byPayment = new Map<string, number>();
  for (const order of orders) {
    byStatus.set(order.status, (byStatus.get(order.status) ?? 0) + 1);
    byPayment.set(order.payment, (byPayment.get(order.payment) ?? 0) + 1);
  }

  const lowStock = products
    .flatMap((p) =>
      p.cartonOptions.map((o) => ({
        productId: p.id,
        name: p.name,
        modelNumber: p.modelNumber,
        label: o.label,
        stockCartons: o.stockCartons,
      })),
    )
    .filter((s) => s.stockCartons <= 5)
    .sort((a, b) => a.stockCartons - b.stockCartons);

  return {
    totals: {
      orders: orders.length,
      validOrders: valid.length,
      revenue,
      cartons,
      pairs,
      averageOrder: valid.length ? Math.round(revenue / valid.length) : 0,
      products: products.length,
    },
    daily: [...byDay.entries()].map(([day, v]) => ({ day, ...v })),
    byCategory: [...byCategory.entries()]
      .map(([category, v]) => ({ category, ...v }))
      .sort((a, b) => b.revenue - a.revenue),
    topProducts: [...byProduct.values()].sort((a, b) => b.cartons - a.cartons).slice(0, 10),
    byStatus: Object.fromEntries(byStatus),
    byPayment: Object.fromEntries(byPayment),
    lowStock,
  };
}

export type Reports = ReturnType<typeof buildReports>;
