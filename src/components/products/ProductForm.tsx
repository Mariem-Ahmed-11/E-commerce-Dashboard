import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useRef } from "react";
import { Upload } from "lucide-react";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CATEGORIES = ["Electronics", "Apparel", "Home", "Beauty", "Sports", "Books"];
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  sku: z.string().min(2, "SKU is required"),
  category: z.string().min(1, "Category required"),
  price: z.coerce.number().min(0.01, "Price must be > 0"),
  cost: z.coerce.number().min(0, "Cost must be ≥ 0"),
  stock: z.coerce.number().int().min(0, "Stock must be ≥ 0"),
  status: z.enum(["active", "draft", "archived"]),
  image: z.string().min(1),
  description: z.string().max(500),
});
export type ProductFormValues = z.infer<typeof schema>;

export function ProductForm({
  initial, onSubmit, onCancel,
}: {
  initial?: Partial<Product>;
  onSubmit: (v: ProductFormValues) => void;
  onCancel: () => void;
}) {
  const [imagePreview, setImagePreview] = useState(initial?.image || FALLBACK_IMAGE);
  const fileRef = useRef<HTMLInputElement>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initial?.name ?? "",
      sku: initial?.sku ?? `SKU-${Math.floor(Math.random() * 9000 + 1000)}`,
      category: initial?.category ?? "Electronics",
      price: initial?.price ?? 0,
      cost: initial?.cost ?? 0,
      stock: initial?.stock ?? 0,
      status: (initial?.status as "active" | "draft" | "archived") ?? "active",
      image: initial?.image ?? FALLBACK_IMAGE,
      description: initial?.description ?? "",
    },
  });

  const onImagePicked = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = String(e.target?.result || "");
      setImagePreview(url);
      form.setValue("image", url, { shouldValidate: true });
    };
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex items-center gap-4">
        <img src={imagePreview} alt="" className="h-20 w-20 rounded-lg border border-border object-cover" />
        <div>
          <input
            ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => e.target.files?.[0] && onImagePicked(e.target.files[0])}
          />
          <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="mr-2 h-3.5 w-3.5" /> Upload image
          </Button>
          <p className="mt-1 text-xs text-muted-foreground">PNG, JPG up to ~2 MB</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Product name</Label>
          <Input {...form.register("name")} />
          {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>SKU</Label>
          <Input {...form.register("sku")} />
        </div>
        <div className="space-y-1.5">
          <Label>Category</Label>
          <Select value={form.watch("category")} onValueChange={(v) => form.setValue("category", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Price ($)</Label>
          <Input type="number" step="0.01" {...form.register("price")} />
          {form.formState.errors.price && <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Cost ($)</Label>
          <Input type="number" step="0.01" {...form.register("cost")} />
        </div>
        <div className="space-y-1.5">
          <Label>Stock</Label>
          <Input type="number" {...form.register("stock")} />
          {form.formState.errors.stock && <p className="text-xs text-destructive">{form.formState.errors.stock.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={form.watch("status")} onValueChange={(v) => form.setValue("status", v as "active" | "draft" | "archived")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Description</Label>
          <Textarea rows={3} {...form.register("description")} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial?.id ? "Save changes" : "Create product"}</Button>
      </div>
    </form>
  );
}
