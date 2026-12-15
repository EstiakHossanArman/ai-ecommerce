"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, RefreshCw, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AdminShell from "../admin/components/admin-shell";
import PageHead from "../admin/components/page-head";
import Pagination from "../admin/components/pagination";
import StatusBadge from "../admin/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function ReviewsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/reviews", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not load reviews.");
      setRows(result.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);
  const toggle = async (review) => {
    const response = await fetch("/api/reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: review.id, is_visible: !review.is_visible }) });
    const result = await response.json();
    if (!response.ok) return toast.error(result.message || "Could not update review.");
    toast.success(review.is_visible ? "Review hidden from the store." : "Review is visible again.");
    load();
  };
  const remove = async (review) => {
    if (!window.confirm("Delete this review permanently?")) return;
    const response = await fetch(`/api/reviews?id=${review.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) return toast.error(result.message || "Could not delete review.");
    toast.success("Review deleted.");
    load();
  };
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);
  return (
    <AdminShell>
      <PageHead title="Reviews" description="Moderate customer reviews. Hidden reviews disappear from the store and from product ratings.">
        <Button variant="outline" onClick={load} disabled={loading}><RefreshCw className={loading ? "animate-spin" : ""} /> Refresh</Button>
      </PageHead>
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Customer</TableHead><TableHead>Rating</TableHead><TableHead>Review</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {loading ? Array.from({ length: 4 }, (_, i) => <TableRow key={i}><TableCell colSpan={6}><Skeleton className="h-5 w-full" /></TableCell></TableRow>)
              : visible.length ? visible.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.product ?? `#${r.product_id}`}</TableCell>
                  <TableCell>{r.author}</TableCell>
                  <TableCell><span className="flex items-center gap-1"><Star className="size-4 fill-amber-400 text-amber-400" />{r.rating}</span></TableCell>
                  <TableCell className="max-w-xs whitespace-normal text-sm">{r.comment}</TableCell>
                  <TableCell><StatusBadge value={r.is_visible ? "Active" : "Inactive"} /></TableCell>
                  <TableCell className="space-x-2 text-right">
                    <Button variant="outline" size="sm" onClick={() => toggle(r)}>{r.is_visible ? <><EyeOff /> Hide</> : <><Eye /> Show</>}</Button>
                    <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => remove(r)}><Trash2 /> Delete</Button>
                  </TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={6} className="py-12 text-center text-muted-foreground">No reviews yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      <Pagination page={page} pageCount={pageCount} total={rows.length} onChange={setPage} />
    </AdminShell>
  );
}
