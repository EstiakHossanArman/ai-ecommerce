"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import AdminShell from "../admin/components/admin-shell";
import PageHead from "../admin/components/page-head";
import Pagination from "../admin/components/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function ActivityPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/activity", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not load activity.");
      setRows(result.data);
      setPage(1);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);
  return (
    <AdminShell>
      <PageHead title="Activity log" description="Who changed what — orders, products, stock, settings and reviews.">
        <Button variant="outline" onClick={load} disabled={loading}><RefreshCw className={loading ? "animate-spin" : ""} /> Refresh</Button>
      </PageHead>
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="rounded-xl border bg-background">
        <Table>
          <TableHeader><TableRow><TableHead>When</TableHead><TableHead>Action</TableHead><TableHead>Details</TableHead></TableRow></TableHeader>
          <TableBody>
            {loading ? Array.from({ length: 5 }, (_, i) => <TableRow key={i}><TableCell colSpan={3}><Skeleton className="h-5 w-full" /></TableCell></TableRow>)
              : visible.length ? visible.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{new Date(r.created_at).toLocaleString()}</TableCell>
                  <TableCell><Badge variant="secondary">{r.action}</Badge></TableCell>
                  <TableCell>{r.detail}</TableCell>
                </TableRow>
              )) : <TableRow><TableCell colSpan={3} className="py-12 text-center text-muted-foreground">No activity recorded yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      <Pagination page={page} pageCount={pageCount} total={rows.length} onChange={setPage} />
    </AdminShell>
  );
}
