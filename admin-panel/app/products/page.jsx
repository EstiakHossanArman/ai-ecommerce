"use client";

import { useEffect, useMemo, useState } from "react";
import ProductForm from "./components/product-form";
import ProductTable from "./components/product-table";
import {
  deleteProduct,
  getProducts,
  saveProduct,
} from "./services/product.service";
import { Plus, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import PageHead from "../admin/components/page-head";
import AdminShell from "../admin/components/admin-shell";
import Pagination from "../admin/components/pagination";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["Tech", "Home", "Lifestyle"]);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const pageSize = 8;
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getProducts();
      setProducts(result.data || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetch("/api/categories", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || "Categories could not be loaded.");
        const names = result.data.map((category) => category.name);
        if (names.length) setCategories(names);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);
  useEffect(() => {
    load();
  }, []);
  const filtered = useMemo(
    () =>
      products.filter((product) =>
        product.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [products, query],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleProducts = filtered.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => setPage(1), [query, products.length]);
  const save = async (payload) => {
    try {
      const product = await saveProduct(payload);
      setProducts((current) => [
        product,
        ...current.filter((item) => item.id !== product.id),
      ]);
      setEditing(null);
      setNotice("Product saved successfully.");
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  };
  const select = (ids, on) => setSelected((current) => (on ? [...new Set([...current, ...ids])] : current.filter((id) => !ids.includes(id))));
  const removeSelected = async () => {
    if (!window.confirm(`Delete ${selected.length} selected products?`)) return;
    let failed = 0;
    for (const id of selected) {
      try { await deleteProduct(id); } catch { failed += 1; }
    }
    setProducts((current) => current.filter((item) => !selected.includes(item.id)));
    setSelected([]);
    failed ? setError(`${failed} products could not be deleted.`) : setNotice("Selected products deleted.");
  };
  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await deleteProduct(product.id);
      setProducts((current) =>
        current.filter((item) => item.id !== product.id),
      );
      setNotice("Product deleted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };
  return (
    <AdminShell>
      <PageHead title="Products" description="Manage your store catalogue.">
        <Button onClick={() => setEditing({})}><Plus /> Add product</Button>
      </PageHead>
      <div className="mb-4 flex gap-2">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search products" placeholder="Search products" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Button variant="outline" onClick={load} disabled={loading}><RefreshCw className={loading ? "animate-spin" : ""} /> {loading ? "Refreshing..." : "Refresh"}</Button>
      </div>
      {notice && <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800" role="status">{notice}</p>}
      {error && <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
      {selected.length > 0 && (
        <div className="mb-3 flex items-center gap-3 rounded-xl border bg-background p-3">
          <span className="text-sm font-medium">{selected.length} selected</span>
          <Button variant="outline" className="text-destructive hover:text-destructive" onClick={removeSelected}>Delete selected</Button>
          <Button variant="ghost" onClick={() => setSelected([])}>Clear</Button>
        </div>
      )}
      {loading ? <Skeleton className="h-72 w-full rounded-xl" /> : <ProductTable rows={visibleProducts} onEdit={setEditing} onDelete={remove} selected={selected} onSelect={select} />}
      <Pagination page={page} pageCount={pageCount} total={filtered.length} onChange={setPage} />
      <Sheet open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent className="w-full gap-0 sm:max-w-xl">
          {editing && <ProductForm value={editing} categories={categories} onCancel={() => setEditing(null)} onSaved={save} />}
        </SheetContent>
      </Sheet>
    </AdminShell>
  );
}
