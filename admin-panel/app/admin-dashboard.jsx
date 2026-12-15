"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, DollarSign, ShoppingCart, TrendingUp } from "lucide-react";
import AdminShell from "./admin/components/admin-shell";
import PageHead from "./admin/components/page-head";
import StatusBadge from "./admin/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const money = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const responses = await Promise.all([
          fetch("/api/reports", { cache: "no-store" }),
          fetch("/api/orders", { cache: "no-store" }),
          fetch("/api/products", { cache: "no-store" }),
        ]);
        const results = await Promise.all(responses.map(async (response) => ({ ok: response.ok, body: await response.json() })));
        const failed = results.find((result) => !result.ok);
        if (failed) throw new Error(failed.body.message || "Dashboard data could not be loaded.");
        setSummary(results[0].body.data);
        setOrders(results[1].body.data.slice(0, 6));
        setProducts(results[2].body.data.filter((product) => Number(product.stock) < 5));
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : "Dashboard data could not be loaded.");
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const kpis = [
    ["Revenue", money(summary?.revenue), "Excludes cancelled orders", DollarSign],
    ["Orders", Number(summary?.orders || 0).toLocaleString(), "All time", ShoppingCart],
    ["Average order", money(summary?.average_order), "Excludes cancelled orders", TrendingUp],
    ["Low stock", Number(summary?.low_stock || 0).toLocaleString(), "Fewer than 5 units", AlertTriangle],
  ];

  return (
    <AdminShell>
      <PageHead title="Dashboard" description="Live store performance and recent activity.">
        <Button asChild variant="outline"><Link href="/reports">View reports</Link></Button>
      </PageHead>
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
      <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Store overview">
        {kpis.map(([label, value, hint, Icon]) => (
          <Card key={label}>
            <CardHeader className="flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? <Skeleton className="h-8 w-28" /> : <div className="text-2xl font-bold">{value}</div>}
              <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
            </CardContent>
          </Card>
        ))}
      </section>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between"><CardTitle>Recent orders</CardTitle><Button asChild variant="link" size="sm"><Link href="/orders">Manage orders</Link></Button></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading && <TableRow><TableCell colSpan={4}><Skeleton className="h-5 w-full" /></TableCell></TableRow>}
                {!loading && !orders.length && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No orders yet.</TableCell></TableRow>}
                {orders.map((order) => (
                  <TableRow key={order.id}><TableCell className="font-medium">{order.id}</TableCell><TableCell>{order.customer}</TableCell><TableCell>{money(order.total)}</TableCell><TableCell><StatusBadge value={order.status} /></TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center justify-between"><CardTitle>Low stock products</CardTitle><Button asChild variant="link" size="sm"><Link href="/inventory">Manage inventory</Link></Button></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Category</TableHead><TableHead className="text-right">Remaining</TableHead></TableRow></TableHeader>
              <TableBody>
                {loading && <TableRow><TableCell colSpan={3}><Skeleton className="h-5 w-full" /></TableCell></TableRow>}
                {!loading && !products.length && <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No low-stock products.</TableCell></TableRow>}
                {products.slice(0, 8).map((product) => (
                  <TableRow key={product.id}><TableCell className="font-medium">{product.name}</TableCell><TableCell>{product.category}</TableCell><TableCell className="text-right"><StatusBadge value={product.stock === 0 || Number(product.stock) === 0 ? "out of stock" : `${product.stock} left`} /></TableCell></TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}
