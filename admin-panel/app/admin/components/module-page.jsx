"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileText, Pencil, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AdminShell from "./admin-shell";
import PageHead from "./page-head";
import StatusBadge from "./status-badge";
import Pagination from "./pagination";

const config = {
  Orders: {
    endpoint: "orders",
    fields: [
      {
        name: "status",
        label: "Order status",
        type: "select",
        options: ["pending", "processing", "shipped", "delivered", "cancelled", "return_requested", "returned", "refunded"],
      },
      {
        name: "payment_status",
        label: "Payment status",
        type: "select",
        options: ["pending", "paid", "failed", "refund_required", "refunded"],
        required: false,
      },
      { name: "tracking_code", label: "Tracking code", required: false },
    ],
    editOnly: true,
  },
  Customers: {
    endpoint: "customers",
    fields: [
      {
        name: "status",
        label: "Account status",
        type: "select",
        options: ["Active", "Inactive"],
      },
    ],
    editOnly: true,
  },
  Payments: { endpoint: "payments" },
  Reports: { endpoint: "reports" },
  Categories: {
    endpoint: "categories",
    fields: [{ name: "name", label: "Category name" }],
  },
  Coupons: {
    endpoint: "coupons",
    fields: [
      { name: "code", label: "Coupon code" },
      { name: "discount", label: "Discount %", type: "number" },
      {
        name: "expires_at",
        label: "Expires at",
        type: "datetime-local",
        required: false,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["Active", "Inactive"],
        required: false,
      },
    ],
    editable: true,
  },
  Inventory: {
    endpoint: "inventory",
    fields: [{ name: "stock", label: "Stock", type: "number" }],
    editOnly: true,
  },
  Settings: {
    endpoint: "settings",
    fields: [
      { name: "store_name", label: "Store name" },
      { name: "delivery_charge", label: "Delivery charge — inside Dhaka", type: "number" },
      { name: "delivery_charge_outside", label: "Delivery charge — outside Dhaka", type: "number" },
      { name: "bkash_number", label: "bKash number (for customers to pay)", required: false },
      { name: "nagad_number", label: "Nagad number (for customers to pay)", required: false },
    ],
  },
};

export default function ModulePage({
  title,
  description,
  columns = [],
  rows = [],
  empty = "No records available.",
}) {
  const settings = config[title];
  const [items, setItems] = useState(rows);
  const [loading, setLoading] = useState(Boolean(settings));
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [bulkStatus, setBulkStatus] = useState("processing");
  const [bulkBusy, setBulkBusy] = useState(false);
  const pageSize = title === "Settings" || title === "Reports" ? 0 : 8;

  const load = async () => {
    if (!settings) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/${settings.endpoint}`, {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Could not load data.");
      setItems(title === "Settings" ? [result.data] : result.data || []);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load data.",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [title]);

  useEffect(() => {
    setPage(1);
  }, [title, items.length]);

  const bulk = title === "Orders";
  const applyBulk = async () => {
    setBulkBusy(true);
    let failed = 0;
    for (const id of selected) {
      const response = await fetch("/api/orders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status: bulkStatus }) });
      if (!response.ok) failed += 1;
    }
    setBulkBusy(false);
    setSelected([]);
    failed ? toast.error(`${failed} of ${selected.length} orders could not be updated.`) : toast.success(`${selected.length} orders marked ${bulkStatus.replace("_", " ")}.`);
    await load();
  };
  const pageCount = pageSize ? Math.max(1, Math.ceil(items.length / pageSize)) : 1;
  const visibleItems = pageSize
    ? items.slice((page - 1) * pageSize, page * pageSize)
    : items;

  const tableRows = useMemo(() => {
    if (title === "Settings" && items[0])
      return settings.fields.map((field) => [
        field.label,
        items[0][field.name] ?? "",
      ]);
    if (title === "Reports" && items[0]) return Object.entries(items[0]);
    if (title === "Inventory")
      return visibleItems.map((item) => [
        item.product || item.name,
        item.stock,
        item.status,
      ]);
    if (title === "Categories")
      return visibleItems.map((item) => [
        item.name,
        item.product_count ?? 0,
        item.status,
      ]);
    if (title === "Coupons")
      return visibleItems.map((item) => [
        item.code,
        `${item.discount}%`,
        item.status || "Active",
      ]);
    if (title === "Customers")
      return visibleItems.map((item) => [
        item.name || item.email,
        item.orders ?? 0,
        item.status || "Active",
      ]);
    if (title === "Orders")
      return visibleItems.map((item) => [
        item.id,
        `${item.customer}${item.phone ? ` · ${item.phone}` : ""}`,
        `৳${Number(item.total).toFixed(2)}`,
        `${item.status.replace("_", " ")} · ${item.payment_method}${item.payment_ref ? ` (${item.payment_ref})` : ""}: ${item.payment_status}`,
      ]);
    if (title === "Payments")
      return visibleItems.map((item) => [
        item.order_id,
        item.method,
        item.amount,
        item.status,
      ]);
    return items;
  }, [items, title, settings, visibleItems]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const method =
      title === "Inventory" ||
      title === "Orders" ||
      title === "Customers" ||
      (title === "Coupons" && editing?.id)
        ? "PATCH"
        : title === "Settings" || editing?.id
          ? "PUT"
          : "POST";
    const payload =
      title === "Inventory"
        ? { id: editing.id, stock: Number(data.stock) }
        : title === "Orders"
          ? {
              id: editing.id,
              status: data.status,
              tracking_code: data.tracking_code,
              payment_status: data.payment_status,
            }
          : title === "Customers"
            ? { id: editing.id, status: data.status }
            : title === "Coupons"
              ? {
                  id: editing.id,
                  code: String(data.code || "").toUpperCase(),
                  discount: Number(data.discount),
                  expires_at: data.expires_at,
                  status: data.status,
                }
              : data;
    try {
      const response = await fetch(`/api/${settings.endpoint}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Could not save changes.");
      setEditing(null);
      toast.success("Changes saved.");
      await load();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not save changes.",
      );
    } finally {
      setSaving(false);
    }
  };

  const hasActions = settings?.editOnly || settings?.editable;
  const heads = title === "Settings" ? ["Setting", "Value"] : columns;
  const statusCol = { Orders: 3, Inventory: 2, Categories: 2, Coupons: 2, Customers: 2, Payments: 3 }[title];
  return (
    <AdminShell>
      <PageHead title={title} description={description}>
        {settings && !settings.editOnly && <Button onClick={() => setEditing({})}><Plus /> Add {title === "Settings" ? "setting" : title.slice(0, -1).toLowerCase()}</Button>}
        {title === "Orders" && <Button asChild variant="outline"><a href="/api/orders/export" download><Download /> Export CSV</a></Button>}
        <Button variant="outline" onClick={load} disabled={loading}><RefreshCw className={loading ? "animate-spin" : ""} /> {loading ? "Loading..." : "Refresh"}</Button>
      </PageHead>
      {error && <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
      {bulk && selected.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border bg-background p-3">
          <span className="text-sm font-medium">{selected.length} selected</span>
          <Select value={bulkStatus} onValueChange={setBulkStatus}>
            <SelectTrigger className="w-44 capitalize"><SelectValue /></SelectTrigger>
            <SelectContent>{config.Orders.fields[0].options.map((o) => <SelectItem key={o} value={o} className="capitalize">{o.replaceAll("_", " ")}</SelectItem>)}</SelectContent>
          </Select>
          <Button onClick={applyBulk} disabled={bulkBusy}>{bulkBusy ? "Updating..." : "Update status"}</Button>
          <Button variant="ghost" onClick={() => setSelected([])}>Clear</Button>
        </div>
      )}
      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              {bulk && <TableHead className="w-10"><Checkbox aria-label="Select all on this page" checked={visibleItems.length > 0 && visibleItems.every((o) => selected.includes(o.id))} onCheckedChange={(v) => setSelected(v ? [...new Set([...selected, ...visibleItems.map((o) => o.id)])] : selected.filter((id) => !visibleItems.some((o) => o.id === id)))} /></TableHead>}
              {heads.map((column) => <TableHead key={column}>{column}</TableHead>)}
              {hasActions && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 4 }, (_, i) => <TableRow key={i}><TableCell colSpan={heads.length + 1}><Skeleton className="h-5 w-full" /></TableCell></TableRow>)
            ) : tableRows.length ? (
              tableRows.map((row, index) => (
                <TableRow key={index} data-state={bulk && selected.includes(visibleItems[index]?.id) ? "selected" : undefined}>
                  {bulk && <TableCell><Checkbox aria-label="Select order" checked={selected.includes(visibleItems[index]?.id)} onCheckedChange={(v) => setSelected(v ? [...selected, visibleItems[index].id] : selected.filter((id) => id !== visibleItems[index].id))} /></TableCell>}
                  {Array.isArray(row) ? row.map((cell, cellIndex) => (
                    <TableCell key={cellIndex} className={cellIndex === 0 ? "font-medium" : ""}>
                      {cellIndex === statusCol && cell ? <StatusBadge value={String(cell).split(" · ")[0].split(":").pop()} /> : String(cell ?? "")}
                      {title === "Orders" && cellIndex === 3 && <span className="ml-2 text-xs text-muted-foreground">{String(cell).split(" · ")[1]}</span>}
                    </TableCell>
                  )) : <TableCell>{String(row)}</TableCell>}
                  {hasActions && (
                    <TableCell className="space-x-2 text-right">
                      <Button variant="outline" size="sm" onClick={() => setEditing({ ...visibleItems[index], expires_at: visibleItems[index].expires_at ? new Date(visibleItems[index].expires_at).toISOString().slice(0, 16) : "" })}>
                        <Pencil /> {title === "Inventory" ? "Edit stock" : "Edit"}
                      </Button>
                      {title === "Orders" && (
                        <Button asChild variant="outline" size="sm"><a href={`/orders/${String(visibleItems[index].id).replace(/\D/g, "")}/invoice`} target="_blank" rel="noreferrer"><FileText /> Invoice</a></Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={heads.length + 1} className="py-12 text-center text-muted-foreground">{empty}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <Pagination page={page} pageCount={pageCount} total={items.length} onChange={setPage} />
      <Sheet open={Boolean(editing && settings)} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {editing && settings && (
            <form className="flex h-full flex-col" onSubmit={save}>
              <SheetHeader>
                <SheetTitle>{editing.id ? "Edit" : "Add"} {title === "Settings" ? "settings" : title.slice(0, -1).toLowerCase()}</SheetTitle>
                <SheetDescription>Make your changes and save.</SheetDescription>
              </SheetHeader>
              <div className="flex-1 space-y-4 overflow-y-auto px-4">
                {settings.fields.map((field) => (
                  <div className="space-y-2" key={field.name}>
                    <Label htmlFor={`f-${field.name}`}>{field.label}</Label>
                    {field.type === "select" ? (
                      <Select name={field.name} defaultValue={editing[field.name] ?? field.options[0]} required={field.required !== false}>
                        <SelectTrigger id={`f-${field.name}`} className="w-full capitalize"><SelectValue /></SelectTrigger>
                        <SelectContent>{field.options.map((option) => <SelectItem key={option} value={option} className="capitalize">{option.replaceAll("_", " ")}</SelectItem>)}</SelectContent>
                      </Select>
                    ) : (
                      <Input id={`f-${field.name}`} name={field.name} type={field.type || "text"} defaultValue={editing[field.name] ?? ""} required={field.required !== false} />
                    )}
                  </div>
                ))}
              </div>
              <SheetFooter className="flex-row border-t">
                <Button disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
                <Button variant="outline" type="button" onClick={() => setEditing(null)}>Cancel</Button>
              </SheetFooter>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </AdminShell>
  );
}
