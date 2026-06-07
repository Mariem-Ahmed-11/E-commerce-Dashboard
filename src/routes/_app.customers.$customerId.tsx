import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Mail, Phone, MapPin, Calendar } from "lucide-react";
import { useData } from "@/context/DataContext";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/_app/customers/$customerId")({
  head: () => ({ meta: [{ title: "Customer — ShopDash" }] }),
  component: CustomerDetailPage,
});

function CustomerDetailPage() {
  const { customerId } = Route.useParams();
  const { customers, orders } = useData();
  const navigate = useNavigate();
  const customer = customers.find((c) => c.id === customerId);

  if (!customer) {
    return (
      <div>
        <PageHeader title="Customer not found" />
        <Button variant="outline" asChild><Link to="/customers"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link></Button>
      </div>
    );
  }

  const cOrders = orders.filter((o) => o.customerId === customer.id);
  const valid = cOrders.filter((o) => o.status !== "cancelled");
  const ltv = valid.reduce((s, o) => s + o.total, 0);
  const avg = valid.length ? ltv / valid.length : 0;

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/customers" })} className="mb-2">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to customers
      </Button>
      <PageHeader title={customer.name} description={customer.email} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full gradient-primary text-2xl font-bold text-primary-foreground">
              {customer.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">{customer.name}</h3>
            <p className="text-xs text-muted-foreground">Customer since {formatDate(customer.joinedAt)}</p>
          </div>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-center gap-3 text-muted-foreground"><Mail className="h-4 w-4" />{customer.email}</div>
            <div className="flex items-center gap-3 text-muted-foreground"><Phone className="h-4 w-4" />{customer.phone}</div>
            <div className="flex items-center gap-3 text-muted-foreground"><MapPin className="h-4 w-4" />{customer.location}</div>
            <div className="flex items-center gap-3 text-muted-foreground"><Calendar className="h-4 w-4" />Joined {formatDate(customer.joinedAt)}</div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-4 text-center">
            <div><div className="font-display text-xl font-bold">{cOrders.length}</div><div className="text-[10px] uppercase text-muted-foreground">Orders</div></div>
            <div><div className="font-display text-xl font-bold">{formatCurrency(ltv)}</div><div className="text-[10px] uppercase text-muted-foreground">LTV</div></div>
            <div><div className="font-display text-xl font-bold">{formatCurrency(avg)}</div><div className="text-[10px] uppercase text-muted-foreground">Avg</div></div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card lg:col-span-2">
          <div className="border-b border-border p-5">
            <h3 className="font-display text-lg font-semibold">Purchase history</h3>
            <p className="text-xs text-muted-foreground">{cOrders.length} orders</p>
          </div>
          {cOrders.length === 0 ? (
            <EmptyState title="No orders yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {cOrders.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).map((o) => (
                    <tr key={o.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3"><Link to="/orders/$orderId" params={{ orderId: o.id }} className="font-mono text-xs font-medium text-primary hover:underline">{o.id}</Link></td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(o.createdAt)}</td>
                      <td className="px-4 py-3 font-medium">{formatCurrency(o.total)}</td>
                      <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
