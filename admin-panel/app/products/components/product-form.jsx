"use client";

import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { validateProduct } from "../schema/product.schema";

const initial = {
  name: "",
  category: "",
  price: "",
  comparePrice: "",
  stock: "",
  description: "",
  image: "",
  images: [],
  optionsText: "",
  badge: "",
  featured: false,
};

const MAX_IMAGES = 8;

function compress(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(file.name + " is not a valid image."));
    };
    img.src = url;
  });
}

export default function ProductForm({ value, categories, onCancel, onSaved }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!value) return setForm(initial);
    let optionsText = "";
    try {
      optionsText = JSON.parse(value.options || "[]")
        .map((o) => o.name + ": " + o.values.join(", "))
        .join("\n");
    } catch {}
    setForm({ ...value, optionsText });
  }, [value]);
  const [imageError, setImageError] = useState("");
  if (!value) return <p className="p-4 text-sm text-muted-foreground">Select a product to edit or click Add product.</p>;
  const images = form.images || [];
  const addFiles = async (event) => {
    const files = [...event.target.files].filter((f) => f.type.startsWith("image/"));
    event.target.value = "";
    setImageError("");
    try {
      const room = MAX_IMAGES - images.length;
      if (files.length > room) setImageError("You can add up to " + MAX_IMAGES + " images.");
      const added = [];
      for (const file of files.slice(0, Math.max(0, room))) {
        const dataUrl = await compress(file);
        added.push({ key: crypto.randomUUID(), src: dataUrl, dataUrl });
      }
      setForm((current) => ({ ...current, images: [...(current.images || []), ...added] }));
    } catch (error) {
      setImageError(error.message);
    }
  };
  const makeMain = (index) =>
    setForm((current) => {
      const next = [...current.images];
      const [picked] = next.splice(index, 1);
      return { ...current, images: [picked, ...next] };
    });
  const removeImage = (index) =>
    setForm((current) => ({ ...current, images: current.images.filter((_, i) => i !== index) }));
  const update = (field, next) =>
    setForm((current) => ({ ...current, [field]: next }));
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validateProduct(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      await onSaved({
        ...form,
        options: (form.optionsText || "")
          .split("\n")
          .map((line) => {
            const [name, ...rest] = line.split(":");
            return { name: (name || "").trim(), values: rest.join(":").split(",").map((v) => v.trim()).filter(Boolean) };
          })
          .filter((o) => o.name && o.values.length),
        images: images.map(({ id, dataUrl, url }) => (id ? { id } : dataUrl ? { dataUrl } : { url })),
        price: Number(form.price),
        stock: Number(form.stock),
      });
    } finally {
      setSaving(false);
    }
  };
  return (
    <form className="flex h-full flex-col" onSubmit={submit} noValidate>
      <SheetHeader><SheetTitle>{value.id ? "Edit" : "Add"} product</SheetTitle><SheetDescription>Fill in the product details and save.</SheetDescription></SheetHeader>
      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-4">
        <div className="space-y-2"><Label htmlFor="p-name">Product name</Label><Input id="p-name" value={form.name || ""} onChange={(e) => update("name", e.target.value)} required />{errors.name && <small className="text-xs text-destructive">{errors.name}</small>}</div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={form.category || categories[0] || ""} onValueChange={(v) => update("category", v)}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Select category" /></SelectTrigger>
            <SelectContent>{categories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}</SelectContent>
          </Select>
          {errors.category && <small className="text-xs text-destructive">{errors.category}</small>}
        </div>
        <div className="space-y-2"><Label htmlFor="p-desc">Description</Label><Textarea id="p-desc" value={form.description || ""} onChange={(e) => update("description", e.target.value)} rows={4} /></div>
        <div className="space-y-2">
          <Label>Product images</Label>
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed p-4 text-center text-sm hover:bg-accent">
            <input type="file" accept="image/*" multiple onChange={addFiles} hidden />
            <span className="flex items-center gap-2 font-medium"><ImagePlus className="size-4" /> Choose images</span>
            <small className="text-muted-foreground">{images.length}/{MAX_IMAGES} · the first image is the main image</small>
          </label>
          {imageError && <small className="text-xs text-destructive">{imageError}</small>}
          {images.length > 0 && (
            <ul className="grid grid-cols-4 gap-2">
              {images.map((image, index) => (
                <li key={image.key || image.id || image.src} className={"relative aspect-square overflow-hidden rounded-lg border " + (index === 0 ? "ring-2 ring-[#c86542]" : "")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.src} alt={"Product image " + (index + 1)} className="size-full object-cover" />
                  {index === 0 ? (
                    <span className="absolute bottom-1 left-1 rounded bg-[#c86542] px-1.5 text-[10px] font-medium text-white">Main</span>
                  ) : (
                    <button type="button" className="absolute bottom-1 left-1 rounded bg-background/90 px-1.5 text-[10px] font-medium" onClick={() => makeMain(index)}>Set main</button>
                  )}
                  <button type="button" className="absolute right-1 top-1 rounded-full bg-background/90 p-0.5" aria-label="Remove image" onClick={() => removeImage(index)}><X className="size-3" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="p-options">Options (optional, one per line)</Label>
          <Textarea id="p-options" value={form.optionsText || ""} onChange={(e) => update("optionsText", e.target.value)} rows={3} placeholder={"Size: S, M, L, XL\nColor: Black, White"} />
          <small className="text-xs text-muted-foreground">Customers pick one value per line, e.g. Size and Color.</small>
        </div>
        <div className="space-y-2"><Label htmlFor="p-badge">Badge</Label><Input id="p-badge" value={form.badge || ""} onChange={(e) => update("badge", e.target.value)} maxLength={80} /></div>
        <Label className="flex items-center gap-2 font-normal"><Checkbox checked={Boolean(form.featured)} onCheckedChange={(v) => update("featured", v === true)} /> Feature this product on the storefront</Label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2"><Label htmlFor="p-price">Price (BDT)</Label><Input id="p-price" type="number" min="0" value={form.price ?? ""} onChange={(e) => update("price", e.target.value)} required />{errors.price && <small className="text-xs text-destructive">{errors.price}</small>}</div>
          <div className="space-y-2"><Label htmlFor="p-compare">Compare-at price</Label><Input id="p-compare" type="number" min={form.price || "0"} value={form.comparePrice ?? ""} onChange={(e) => update("comparePrice", e.target.value)} />{errors.comparePrice && <small className="text-xs text-destructive">{errors.comparePrice}</small>}</div>
        </div>
        <div className="space-y-2"><Label htmlFor="p-stock">Stock</Label><Input id="p-stock" type="number" min="0" value={form.stock ?? ""} onChange={(e) => update("stock", e.target.value)} required />{errors.stock && <small className="text-xs text-destructive">{errors.stock}</small>}</div>
      </div>
      <SheetFooter className="flex-row border-t">
        <Button disabled={saving}>{saving ? "Saving..." : "Save product"}</Button>
        <Button variant="outline" type="button" onClick={onCancel}>Cancel</Button>
      </SheetFooter>
    </form>
  );
}
