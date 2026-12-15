"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

type Customer = { name: string; email: string; phone?: string; address?: string; city?: string; postcode?: string };
type Order = {
  id: number;
  status: string;
  payment_method: string;
  payment_status: string;
  tracking_code: string | null;
  total: number | string;
  created_at: string;
  items: Array<{
    product_name: string;
    quantity: number;
    unit_price: number | string;
  }>;
};

export default function AccountPage() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    async function loadAccount() {
      try {
        const [profileResponse, ordersResponse] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/orders", { cache: "no-store" }),
        ]);
        if (profileResponse.status === 401) return;
        const [profile, orderData] = await Promise.all([
          profileResponse.json(),
          ordersResponse.json(),
        ]);
        if (!profileResponse.ok || !ordersResponse.ok) {
          throw new Error(
            profile.message ||
              orderData.message ||
              "Could not load your account.",
          );
        }
        setCustomer(profile.data);
        setOrders(orderData.data);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load your account.",
        );
      } finally {
        setLoading(false);
      }
    }
    loadAccount();
  }, []);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) return setError(result.message || "Could not save.");
    setCustomer((current) => (current ? { ...current, ...result.data } : current));
    setNotice("Delivery details saved.");
  }
  async function requestReturn(id: number) {
    if (!window.confirm("Request a return for this order?")) return;
    const response = await fetch("/api/orders/return", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: id }) });
    const result = await response.json();
    if (!response.ok) return setError(result.message || "Could not request a return.");
    setOrders((current) => current.map((o) => (o.id === id ? { ...o, status: "return_requested" } : o)));
  }
  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) {
      setError("Could not sign out. Please try again.");
      return;
    }
    setCustomer(null);
    setOrders([]);
  }

  const wrap = "mx-auto w-[min(900px,calc(100%-32px))] py-10";
  if (loading) {
    return (
      <main className={wrap}>
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-6 h-64 w-full" />
      </main>
    );
  }

  if (!customer) {
    return (
      <main className={wrap}>
        <Card className="mx-auto max-w-md text-center shadow-lg">
          <CardHeader>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">YOUR SPACE</p>
            <CardTitle className="font-serif text-3xl">My account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">Sign in to view your orders and delivery updates. Guest checkout is also available.</p>
            <div className="flex justify-center gap-3">
              <Button asChild className="rounded-full"><Link href="/login">Sign in</Link></Button>
              <Button asChild variant="outline" className="rounded-full"><Link href="/register">Create account</Link></Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className={wrap}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">YOUR SPACE</p>
          <h1 className="mt-1 font-serif text-4xl">Welcome, {customer.name}</h1>
          <p className="text-muted-foreground">{customer.email}</p>
        </div>
        <Button variant="outline" className="rounded-full" onClick={signOut}>Sign out</Button>
      </div>
      {error && <p className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert">{error}</p>}
      {notice && <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800" role="status">{notice}</p>}
      <Card>
        <CardHeader><CardTitle>Delivery details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="phone">Mobile</Label><Input id="phone" name="phone" type="tel" defaultValue={customer.phone ?? ""} placeholder="01XXXXXXXXX" /></div>
              <div className="space-y-2"><Label htmlFor="city">City</Label><Input id="city" name="city" defaultValue={customer.city ?? ""} placeholder="Dhaka" /></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="address">Address</Label><Input id="address" name="address" defaultValue={customer.address ?? ""} placeholder="House, road, area" /></div>
              <div className="space-y-2"><Label htmlFor="postcode">Postcode</Label><Input id="postcode" name="postcode" defaultValue={customer.postcode ?? ""} /></div>
            </div>
            <Button>Save details</Button>
          </form>
        </CardContent>
      </Card>
      <section className="mt-10">
        <h2 className="mb-4 font-serif text-2xl">Your orders</h2>
        {orders.length ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="shadow-none">
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>Order #NM-{String(order.id).padStart(4, "0")}</strong>
                    <span className="text-sm text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{order.items.map((item) => `${item.product_name} × ${item.quantity}`).join(", ")}</p>
                  <Separator />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="capitalize">{order.status.replace("_", " ")}</Badge>
                      <span className="text-sm text-muted-foreground">{order.payment_method} ({order.payment_status})</span>
                    </div>
                    <strong>৳{Number(order.total).toFixed(2)}</strong>
                  </div>
                  {order.tracking_code && <p className="text-sm">Tracking: <b>{order.tracking_code}</b></p>}
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm"><Link href="/track">Track</Link></Button>
                    {order.status === "delivered" && <Button type="button" variant="outline" size="sm" onClick={() => requestReturn(order.id)}>Request return</Button>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No orders yet. <Link className="font-medium text-foreground underline underline-offset-4" href="/shop">Start shopping</Link></p>
        )}
      </section>
    </main>
  );
}
