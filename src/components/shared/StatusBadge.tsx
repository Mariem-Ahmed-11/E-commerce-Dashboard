import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const MAP: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning/15 text-warning border-warning/20" },
  processing: { label: "Processing", className: "bg-info/15 text-info border-info/20" },
  shipped: { label: "Shipped", className: "bg-primary/15 text-primary border-primary/20" },
  delivered: { label: "Delivered", className: "bg-success/15 text-success border-success/20" },
  cancelled: { label: "Cancelled", className: "bg-destructive/15 text-destructive border-destructive/20" },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const cfg = MAP[status];
  return (
    <Badge variant="outline" className={cn("border font-medium", cfg.className)}>
      {cfg.label}
    </Badge>
  );
}
