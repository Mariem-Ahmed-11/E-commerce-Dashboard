import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AlertTriangle, Boxes, Package, TrendingDown, Plus, Minus } from "lucide-react";
import { toast } from "sonner";
import { useData } from "@/context/DataContext";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatNumber } from "@/utils/format";

export const Route = createFileRoute("/_app/inventory")({
  head: () => ({ meta: [{ title: "Inventory — ShopDash" }] }),
  component: InventoryPage,
});

const LOW_STOCK_THRESHOLD = 10;

function InventoryPage() {
  const { products, updateProduct, pushNotification } = useData();
  const [query, setQuery] = useState("");

  const stats = useMemo(() => {
    const totalUnits = products.reduce((s, p) => s + p.stock, 0);
    const stockValue = products.reduce((s, p) => s + p.stock * p.cost, 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock < LOW_STOCK_THRESHOLD).length;
    const outOfStock = products.filter((p) => p.stock === 0).length;
    return { totalUnits, stockValue, lowStock, outOfStock };
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products].sort((a, b) => a.stock - b.stock);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }
    return list;
  }, [products, query]);

  const adjust = (id: string, delta: number) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    const newStock = Math.max(0, p.stock + delta);
    updateProduct(id, { stock: newStock });
    if (newStock === 0) pushNotification({ title: "Out of stock", message: `${p.name} is now out of stock`, type: "error" });
    else if (newStock < LOW_STOCK_THRESHOLD) pushNotification({ title: "Low stock alert", message: `${p.name} has only ${newStock} left`, type: "warning" });
  };

  return (
    <div>
      <PageHeader title="Inventory" description="Track stock levels and adjust quantities in real time." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Units" value={formatNumber(stats.totalUnits)} icon={Boxes} accent="primary" index={0} />
        <StatCard label="Stock Value" value={formatCurrency(stats.stockValue)} icon={Package} accent="success" index={1} />
        <StatCard label="Low Stock Items" value={String(stats.lowStock)} icon={AlertTriangle} accent="warning" index={2} />
        <StatCard label="Out of Stock" value={String(stats.outOfStock)} icon={TrendingDown} accent="info" index={3} />
      </div>

      {stats.outOfStock + stats.lowStock > 0 && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-warning" />
          <div className="text-sm">
            <div className="font-medium text-warning-foreground">Inventory attention needed</div>
            <div className="text-muted-foreground">
              {stats.outOfStock} products are out of stock and {stats.lowStock} are running low. Restock soon to avoid lost sales.
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 rounded-xl border border-border bg-card">
        <div className="border-b border-border p-4">
          <Input placeholder="Search inventory…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Stock Level</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Stock Value</th>
                <th className="px-4 py-3 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p) => {
                const pct = Math.min(100, (p.stock / 100) * 100);
                const color = p.stock === 0 ? "bg-destructive" : p.stock < LOW_STOCK_THRESHOLD ? "bg-warning" : "bg-success";
                return (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt="" className="h-9 w-9 rounded-lg object-cover" />
                        <span className="truncate font-medium">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-muted">
                          <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="font-medium">{p.stock}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {p.stock === 0 ? <Badge variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">Out</Badge>
                        : p.stock < LOW_STOCK_THRESHOLD ? <Badge variant="outline" className="border-warning/30 bg-warning/10 text-warning">Low</Badge>
                        : <Badge variant="outline" className="border-success/30 bg-success/10 text-success">In stock</Badge>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatCurrency(p.stock * p.cost)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => adjust(p.id, -1)} aria-label="Decrease"><Minus className="h-3 w-3" /></Button>
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => adjust(p.id, 1)} aria-label="Increase"><Plus className="h-3 w-3" /></Button>
                        <Button variant="outline" size="sm" className="h-7" onClick={() => { adjust(p.id, 10); toast.success(`+10 to ${p.name}`); }}>+10</Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
