import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CreditCard, MapPin, User, Package } from "lucide-react";
import { toast } from "sonner";
import { useData } from "@/context/DataContext";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency, formatDate } from "@/utils/format";
import type { OrderStatus } from "@/types";

export const Route = createFileRoute("/_app/orders/$orderId")({
  head: () => ({ meta: [{ title: "Order details — ShopDash" }] }),
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const { orders, customers, updateOrderStatus, pushNotification } = useData();
  const navigate = useNavigate();

  const order = orders.find((o) => o.id === orderId);
  if (!order) {
    return (
      <div>
        <PageHeader title="Order not found" />
        <Button variant="outline" asChild><Link to="/orders"><ArrowLeft className="mr-2 h-4 w-4" /> Back to orders</Link></Button>
      </div>
    );
  }
  const customer = customers.find((c) => c.id === order.customerId);

  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const tax = Math.round(subtotal * 0.08);
  const shipping = subtotal > 100 ? 0 : 10;

  const handleStatusChange = (status: OrderStatus) => {
    updateOrderStatus(order.id, status);
    pushNotification({ title: "Order status updated", message: `${order.id} → ${status}`, type: "info" });
    toast.success(`Status updated to ${status}`);
  };

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/orders" })} className="mb-2">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to orders
      </Button>
      <PageHeader
        title={`Order ${order.id}`}
        description={`Placed on ${formatDate(order.createdAt)}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={order.status} />
            <Select value={order.status} onValueChange={(v) => handleStatusChange(v as OrderStatus)}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["pending", "processing", "shipped", "delivered", "cancelled"] as OrderStatus[]).map((s) => (
                  <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-border p-5">
            <Package className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-display text-lg font-semibold">Order items</h3>
          </div>
          <div className="divide-y divide-border">
            {order.items.map((it, idx) => (
              <div key={idx} className="flex items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{it.name}</div>
                  <div className="text-xs text-muted-foreground">Qty {it.quantity} × {formatCurrency(it.price)}</div>
                </div>
                <div className="font-semibold">{formatCurrency(it.price * it.quantity)}</div>
              </div>
            ))}
          </div>
          <div className="space-y-1.5 border-t border-border bg-muted/30 p-5 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax (8%)</span><span>{formatCurrency(tax)}</span></div>
            <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-semibold">
              <span>Total</span><span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" /><h4 className="font-medium">Customer</h4></div>
            <div className="mt-3 space-y-1 text-sm">
              <div className="font-medium">{order.customerName}</div>
              <div className="text-muted-foreground">{order.customerEmail}</div>
              {customer && (
                <Button variant="link" className="h-auto p-0 text-xs" asChild>
                  <Link to="/customers/$customerId" params={{ customerId: customer.id }}>View customer profile →</Link>
                </Button>
              )}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground" /><h4 className="font-medium">Shipping</h4></div>
            <div className="mt-3 text-sm text-muted-foreground">{order.shippingAddress}</div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-muted-foreground" /><h4 className="font-medium">Payment</h4></div>
            <div className="mt-3 text-sm capitalize text-muted-foreground">{order.paymentMethod}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
