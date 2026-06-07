import type { Order, Product, Customer } from "@/types";

export interface MonthlyPoint { month: string; revenue: number; orders: number; customers: number; }

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function monthlySeries(orders: Order[], customers: Customer[], months = 12): MonthlyPoint[] {
  const now = new Date();
  const result: MonthlyPoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const inMonth = orders.filter((o) => {
      const t = new Date(o.createdAt);
      return t >= d && t < end && o.status !== "cancelled";
    });
    const newCustomers = customers.filter((c) => {
      const t = new Date(c.joinedAt);
      return t >= d && t < end;
    }).length;
    result.push({
      month: MONTHS[d.getMonth()],
      revenue: Math.round(inMonth.reduce((s, o) => s + o.total, 0)),
      orders: inMonth.length,
      customers: newCustomers,
    });
  }
  return result;
}

export function statusBreakdown(orders: Order[]) {
  const counts: Record<string, number> = {};
  orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

export function topProducts(orders: Order[], products: Product[], n = 5) {
  const totals = new Map<string, { name: string; revenue: number; units: number; image: string }>();
  orders.forEach((o) => {
    if (o.status === "cancelled") return;
    o.items.forEach((it) => {
      const p = products.find((pr) => pr.id === it.productId);
      const cur = totals.get(it.productId) || { name: it.name, revenue: 0, units: 0, image: p?.image || "" };
      cur.revenue += it.price * it.quantity;
      cur.units += it.quantity;
      totals.set(it.productId, cur);
    });
  });
  return [...totals.values()].sort((a, b) => b.revenue - a.revenue).slice(0, n);
}

export function topCustomers(orders: Order[], customers: Customer[], n = 5) {
  const totals = new Map<string, { name: string; email: string; spent: number; orders: number }>();
  orders.forEach((o) => {
    if (o.status === "cancelled") return;
    const c = customers.find((cu) => cu.id === o.customerId);
    if (!c) return;
    const cur = totals.get(c.id) || { name: c.name, email: c.email, spent: 0, orders: 0 };
    cur.spent += o.total;
    cur.orders += 1;
    totals.set(c.id, cur);
  });
  return [...totals.values()].sort((a, b) => b.spent - a.spent).slice(0, n);
}

export function categoryRevenue(orders: Order[], products: Product[]) {
  const totals: Record<string, number> = {};
  orders.forEach((o) => {
    if (o.status === "cancelled") return;
    o.items.forEach((it) => {
      const p = products.find((pr) => pr.id === it.productId);
      if (!p) return;
      totals[p.category] = (totals[p.category] || 0) + it.price * it.quantity;
    });
  });
  return Object.entries(totals).map(([category, revenue]) => ({ category, revenue: Math.round(revenue) }));
}
