import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { DollarSign, ShoppingBag, Users, Package, TrendingUp, ArrowRight } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";
import { useData } from "@/context/DataContext";
import { StatCard } from "@/components/shared/StatCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatNumber, formatRelative } from "@/utils/format";
import { monthlySeries, topProducts, topCustomers, statusBreakdown } from "@/utils/analytics";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — ShopDash" }] }),
  component: DashboardPage,
});

const STATUS_COLORS: Record<string, string> = {
  pending: "var(--color-warning)",
  processing: "var(--color-info)",
  shipped: "var(--color-primary)",
  delivered: "var(--color-success)",
  cancelled: "var(--color-destructive)",
};

function DashboardPage() {
  const { products, orders, customers } = useData();

  const series = monthlySeries(orders, customers);
  const validOrders = orders.filter((o) => o.status !== "cancelled");
  const revenue = validOrders.reduce((s, o) => s + o.total, 0);
  const lastMonth = series.at(-1)!;
  const prevMonth = series.at(-2)!;
  const delta = (a: number, b: number) => (b === 0 ? 0 : ((a - b) / b) * 100);

  const recentOrders = [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6);
  const top = topProducts(orders, products, 5);
  const topCust = topCustomers(orders, customers, 4);
  const breakdown = statusBreakdown(orders);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Welcome back — here's what's happening with your store today."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Revenue" value={formatCurrency(revenue)} delta={delta(lastMonth.revenue, prevMonth.revenue)} icon={DollarSign} accent="primary" index={0} />
        <StatCard label="Total Orders" value={formatNumber(orders.length)} delta={delta(lastMonth.orders, prevMonth.orders)} icon={ShoppingBag} accent="info" index={1} />
        <StatCard label="Customers" value={formatNumber(customers.length)} delta={delta(lastMonth.customers, prevMonth.customers)} icon={Users} accent="success" index={2} />
        <StatCard label="Products" value={formatNumber(products.length)} icon={Package} accent="warning" index={3} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-xl border border-border bg-card p-5 lg:col-span-2"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold">Revenue Analytics</h3>
              <p className="text-xs text-muted-foreground">Last 12 months performance</p>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
              <TrendingUp className="h-3 w-3" /> Trending up
            </div>
          </div>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }}
                  formatter={(v: number) => formatCurrency(v)}
                />
                <Area type="monotone" dataKey="revenue" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h3 className="font-display text-lg font-semibold">Order Status</h3>
          <p className="text-xs text-muted-foreground">Distribution across pipeline</p>
          <div className="mt-2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={breakdown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {breakdown.map((b) => <Cell key={b.name} fill={STATUS_COLORS[b.name]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="rounded-xl border border-border bg-card lg:col-span-2"
        >
          <div className="flex items-center justify-between p-5">
            <div>
              <h3 className="font-display text-lg font-semibold">Recent Orders</h3>
              <p className="text-xs text-muted-foreground">Latest activity from your store</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/orders">View all <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3 font-mono text-xs">{o.id}</td>
                    <td className="px-5 py-3">{o.customerName}</td>
                    <td className="px-5 py-3 font-medium">{formatCurrency(o.total)}</td>
                    <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-5 py-3 text-muted-foreground">{formatRelative(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h3 className="font-display text-lg font-semibold">Top Selling Products</h3>
          <p className="text-xs text-muted-foreground">By revenue</p>
          <div className="mt-4 space-y-3">
            {top.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="w-5 text-xs font-bold text-muted-foreground">#{i + 1}</span>
                <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.units} units sold</div>
                </div>
                <div className="text-sm font-semibold">{formatCurrency(p.revenue)}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h3 className="font-display text-lg font-semibold">Sales Trend</h3>
          <p className="text-xs text-muted-foreground">Monthly order volume</p>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="orders" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-xl border border-border bg-card p-5"
        >
          <h3 className="font-display text-lg font-semibold">Top Customers</h3>
          <p className="text-xs text-muted-foreground">Highest lifetime value</p>
          <div className="mt-4 space-y-3">
            {topCust.map((c, i) => (
              <div key={c.email} className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full gradient-primary font-semibold text-primary-foreground">
                  {c.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{c.name}</div>
                  <div className="truncate text-xs text-muted-foreground">{c.email}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{formatCurrency(c.spent)}</div>
                  <div className="text-xs text-muted-foreground">{c.orders} orders</div>
                </div>
                <span className="ml-2 text-xs font-bold text-muted-foreground">#{i + 1}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
