"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Tracked = {
  id: number; status: string; payment_method: string; payment_status: string; tracking_code: string | null;
  total: string; subtotal: string; delivery_charge: string; discount_amount: string; created_at: string;
  items: Array<{ product_name: string; quantity: number; unit_price: string; variant: string | null }>;
};
const STEPS = ["pending", "processing", "shipped", "delivered"];
const LABEL: Record<string, string> = { pending: "Order placed", processing: "Preparing", shipped: "On the way", delivered: "Delivered" };

export default function TrackPage() {
  const [order, setOrder] = useState<Tracked | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/orders/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    setBusy(false);
    if (!response.ok) {
      setOrder(null);
      return setError(result.message || "Could not find that order.");
    }
    setOrder(result.data);
  }
  const step = order ? STEPS.indexOf(order.status) : -1;
  const closed = order && ["cancelled", "return_requested", "returned", "refunded"].includes(order.status);
  return (
    <main className="mx-auto w-[min(720px,calc(100%-32px))] py-10">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">ORDER TRACKING</p>
      <h1 className="mt-1 mb-6 font-serif text-4xl">Where is my order?</h1>
      <Card>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div className="space-y-2"><Label htmlFor="orderId">Order number</Label><Input id="orderId" name="orderId" required placeholder="#NM-0012" /></div>
            <div className="space-y-2"><Label htmlFor="phone">Mobile number</Label><Input id="phone" name="phone" type="tel" required placeholder="01XXXXXXXXX" /></div>
            <Button disabled={busy}>{busy ? "Checking..." : "Track order"}</Button>
          </form>
        </CardContent>
      </Card>
      {error && <p role="alert" className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
      {order && (
        <Card className="mt-6">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-xl">#NM-{String(order.id).padStart(4, "0")}</CardTitle>
            <Badge variant="secondary" className="capitalize">{order.status.replace("_", " ")}</Badge>
          </CardHeader>
          <CardContent className="space-y-5">
            {closed ? (
              <p className="text-muted-foreground">This order is <b>{order.status.replace("_", " ")}</b>. Contact support if you have questions.</p>
            ) : (
              <ol className="grid grid-cols-4 gap-2">
                {STEPS.map((name, index) => (
                  <li key={name} className="flex flex-col items-center gap-2 text-center">
                    <span className={cn("flex size-9 items-center justify-center rounded-full border text-sm font-semibold", index <= step ? "border-foreground bg-foreground text-background" : "text-muted-foreground")}>
                      {index < step ? <Check className="size-4" /> : index + 1}
                    </span>
                    <span className={cn("text-xs", index <= step ? "font-medium" : "text-muted-foreground")}>{LABEL[name]}</span>
                  </li>
                ))}
              </ol>
            )}
            {order.tracking_code && <p className="text-sm">Courier tracking code: <b>{order.tracking_code}</b></p>}
            <p className="text-sm text-muted-foreground">Payment: {order.payment_method.toUpperCase()} · {order.payment_status}</p>
            <Separator />
            <ul className="space-y-2 text-sm">
              {order.items.map((item, i) => (
                <li key={i} className="flex justify-between gap-4"><span>{item.product_name}{item.variant ? ` (${item.variant})` : ""} × {item.quantity}</span><b>৳{(Number(item.unit_price) * item.quantity).toFixed(2)}</b></li>
              ))}
              <li className="flex justify-between text-muted-foreground"><span>Delivery</span><b>৳{Number(order.delivery_charge).toFixed(2)}</b></li>
              {Number(order.discount_amount) > 0 && <li className="flex justify-between text-green-700"><span>Discount</span><b>−৳{Number(order.discount_amount).toFixed(2)}</b></li>}
              <li className="flex justify-between border-t pt-2 text-base"><span>Total</span><b>৳{Number(order.total).toFixed(2)}</b></li>
            </ul>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
