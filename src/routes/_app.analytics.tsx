import { createFileRoute } from "@tanstack/react-router";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend, RadialBarChart, RadialBar,
} from "recharts";
import { DollarSign, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { useData } from "@/context/DataContext";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { monthlySeries, categoryRevenue, topProducts } from "@/utils/analytics";
import { formatCurrency, formatNumber } from "@/utils/format";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({ meta: [{ title: "Analytics — ShopDash" }] }),
  component: AnalyticsPage,
});

const tooltipStyle = { background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8, fontSize: 12 } as const;

function AnalyticsPage() {
  const { orders, products, customers } = useData();
  const series = monthlySeries(orders, customers);
  const categories = categoryRevenue(orders, products);
  const top = topProducts(orders, products, 6);

  const totalRev = series.reduce((s, p) => s + p.revenue, 0);
  const totalOrders = series.reduce((s, p) => s + p.orders, 0);
  const totalCustomers = series.reduce((s, p) => s + p.customers, 0);
  const aov = totalOrders ? totalRev / totalOrders : 0;

  return (
    <div>
      <PageHeader title="Analytics" description="Deep dive into your store performance." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue (12mo)" value={formatCurrency(totalRev)} icon={DollarSign} accent="primary" index={0} />
        <StatCard label="Orders (12mo)" value={formatNumber(totalOrders)} icon={ShoppingBag} accent="info" index={1} />
        <StatCard label="New Customers" value={formatNumber(totalCustomers)} icon={Users} accent="success" index={2} />
        <StatCard label="Avg Order Value" value={formatCurrency(aov)} icon={TrendingUp} accent="warning" index={3} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-display text-lg font-semibold">Revenue vs Orders</h3>
          <p className="text-xs text-muted-foreground">Monthly trend comparison</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="rev2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ord2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-success)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="l" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area yAxisId="l" type="monotone" dataKey="revenue" stroke="var(--color-primary)" fill="url(#rev2)" strokeWidth={2} />
                <Area yAxisId="r" type="monotone" dataKey="orders" stroke="var(--color-success)" fill="url(#ord2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-display text-lg font-semibold">Customer Growth</h3>
          <p className="text-xs text-muted-foreground">New signups by month</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="customers" stroke="var(--color-info)" strokeWidth={3} dot={{ fill: "var(--color-info)", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-display text-lg font-semibold">Revenue by Category</h3>
          <p className="text-xs text-muted-foreground">Performance breakdown</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} layout="vertical">
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                <YAxis dataKey="category" type="category" tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} width={90} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="var(--color-primary)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-display text-lg font-semibold">Top Products Performance</h3>
          <p className="text-xs text-muted-foreground">Units sold per product</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart data={top.map((t, i) => ({ ...t, fill: `var(--color-chart-${(i % 5) + 1})` }))} innerRadius="20%" outerRadius="100%">
                <RadialBar dataKey="units" cornerRadius={6} background />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend iconSize={8} layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ fontSize: 11 }} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
