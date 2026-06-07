import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Download, Pencil, Trash2, Filter } from "lucide-react";
import { toast } from "sonner";
import { useData } from "@/context/DataContext";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProductForm, type ProductFormValues } from "@/components/products/ProductForm";
import type { Product } from "@/types";
import { formatCurrency } from "@/utils/format";
import { exportToCSV } from "@/utils/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/products")({
  head: () => ({ meta: [{ title: "Products — ShopDash" }] }),
  component: ProductsPage,
});

const PAGE_SIZE = 10;
const CATEGORIES = ["All", "Electronics", "Apparel", "Home", "Beauty", "Sports", "Books"];

type SortKey = "name" | "price" | "stock" | "createdAt";

function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct, pushNotification } = useData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortKey>("createdAt");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = products;
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (status !== "all") list = list.filter((p) => p.status === status);
    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "price") return b.price - a.price;
      if (sort === "stock") return b.stock - a.stock;
      return +new Date(b.createdAt) - +new Date(a.createdAt);
    });
  }, [products, query, category, status, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleCreate = (v: ProductFormValues) => {
    addProduct(v);
    pushNotification({ title: "Product created", message: `${v.name} has been added.`, type: "success" });
    toast.success("Product created");
    setCreating(false);
  };
  const handleUpdate = (v: ProductFormValues) => {
    if (!editing) return;
    updateProduct(editing.id, v);
    toast.success("Product updated");
    setEditing(null);
  };
  const handleDelete = () => {
    if (!deleteId) return;
    const p = products.find((x) => x.id === deleteId);
    deleteProduct(deleteId);
    pushNotification({ title: "Product deleted", message: `${p?.name ?? "Product"} removed.`, type: "warning" });
    toast.success("Product deleted");
    setDeleteId(null);
  };

  const handleExport = () => {
    exportToCSV(
      filtered.map((p) => ({
        id: p.id, name: p.name, sku: p.sku, category: p.category,
        price: p.price, cost: p.cost, stock: p.stock, status: p.status,
      })),
      `products-${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`Exported ${filtered.length} products`);
  };

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${products.length} products in catalog`}
        actions={
          <>
            <Button variant="outline" onClick={handleExport}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
            <Button onClick={() => setCreating(true)}><Plus className="mr-2 h-4 w-4" /> Add Product</Button>
          </>
        }
      />

      <div className="rounded-xl border border-border bg-card">
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name or SKU…" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} className="pl-9" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
              <SelectTrigger className="w-36"><Filter className="mr-1 h-3.5 w-3.5" /><SelectValue /></SelectTrigger>
              <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
              <SelectTrigger className="w-32"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">Newest</SelectItem>
                <SelectItem value="name">Name A→Z</SelectItem>
                <SelectItem value="price">Price High→Low</SelectItem>
                <SelectItem value="stock">Stock High→Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {paged.length === 0 ? (
          <EmptyState title="No products found" description="Try adjusting filters or add a new product." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <AnimatePresence>
                  {paged.map((p) => (
                    <motion.tr
                      key={p.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="hover:bg-muted/30"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                          <div className="min-w-0">
                            <div className="truncate font-medium">{p.name}</div>
                            <div className="truncate text-xs text-muted-foreground">{p.description.slice(0, 40)}…</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                      <td className="px-4 py-3"><Badge variant="secondary">{p.category}</Badge></td>
                      <td className="px-4 py-3 font-medium">{formatCurrency(p.price)}</td>
                      <td className="px-4 py-3">
                        <span className={cn("font-medium", p.stock === 0 ? "text-destructive" : p.stock < 10 ? "text-warning" : "text-foreground")}>
                          {p.stock}
                        </span>
                        {p.stock === 0 && <span className="ml-2 text-xs text-destructive">Out of stock</span>}
                        {p.stock > 0 && p.stock < 10 && <span className="ml-2 text-xs text-warning">Low</span>}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={p.status === "active" ? "default" : "outline"} className="capitalize">{p.status}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => setEditing(p)} aria-label="Edit"><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(p.id)} aria-label="Delete" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border p-4 text-sm">
            <span className="text-muted-foreground">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map((p) => (
                <Button
                  key={p}
                  variant={p === currentPage ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPage(p)}
                >
                  {p}
                </Button>
              ))}
              <Button variant="outline" size="sm" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>Next</Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add new product</DialogTitle>
            <DialogDescription>Fill out the details to add it to your catalog.</DialogDescription>
          </DialogHeader>
          <ProductForm onSubmit={handleCreate} onCancel={() => setCreating(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit product</DialogTitle>
            <DialogDescription>Update product details below.</DialogDescription>
          </DialogHeader>
          {editing && <ProductForm initial={editing} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
