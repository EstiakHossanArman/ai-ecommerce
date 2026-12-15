"use client";

import { use, useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function InvoicePage({ params }) {
  const { id } = use(params);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/orders?id=${id}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not load the order.");
        setOrder(result.data);
      })
      .catch((e) => setError(e.message));
  }, [id]);
  if (error) return <p className="p-8 text-destructive" role="alert">{error}</p>;
  if (!order) return <div className="mx-auto max-w-3xl p-8"><Skeleton className="h-96 w-full" /></div>;
  const money = (n) => `৳${Number(n).toFixed(2)}`;
  return (
    <main className="mx-auto my-8 max-w-3xl rounded-xl border bg-background p-10 shadow-sm print:my-0 print:border-0 print:shadow-none">
      <div className="mb-6 flex justify-end print:hidden">
        <Button onClick={() => window.print()}><Printer /> Print / Save as PDF</Button>
      </div>
      <header className="flex justify-between border-b pb-6">
        <div>
          <h1 className="font-serif text-4xl">Invoice</h1>
          <p className="text-muted-foreground">#NM-{String(order.id).padStart(4, "0")}</p>
        </div>
        <div className="text-right">
          <b className="text-xl">NextMerce</b>
          <p className="text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p>
        </div>
      </header>
      <section className="grid gap-6 py-6 sm:grid-cols-2">
        <div>
          <small className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Bill to</small>
          <p className="mt-1 text-sm"><b>{order.customer_name}</b><br />{order.address}<br />{order.city} {order.postcode}<br />{order.phone}<br />{order.email}</p>
        </div>
        <div>
          <small className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Payment</small>
          <p className="mt-1 text-sm">{String(order.payment_method).toUpperCase()} · {order.payment_status}{order.payment_ref ? <><br />Txn: {order.payment_ref}</> : null}</p>
          {order.note && <><small className="mt-3 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Note</small><p className="mt-1 text-sm">{order.note}</p></>}
        </div>
      </section>
      <table className="w-full text-sm">
        <thead><tr className="border-y bg-secondary/50 text-left"><th className="p-2">Item</th><th className="p-2">Qty</th><th className="p-2">Price</th><th className="p-2 text-right">Amount</th></tr></thead>
        <tbody>
          {order.items.map((item, i) => (
            <tr key={i} className="border-b">
              <td className="p-2">{item.product_name}{item.variant ? ` (${item.variant})` : ""}</td>
              <td className="p-2">{item.quantity}</td>
              <td className="p-2">{money(item.unit_price)}</td>
              <td className="p-2 text-right">{money(item.unit_price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan="3" className="p-2 text-right text-muted-foreground">Subtotal</td><td className="p-2 text-right">{money(order.subtotal)}</td></tr>
          {Number(order.discount_amount) > 0 && <tr><td colSpan="3" className="p-2 text-right text-muted-foreground">Discount{order.coupon_code ? ` (${order.coupon_code})` : ""}</td><td className="p-2 text-right">−{money(order.discount_amount)}</td></tr>}
          <tr><td colSpan="3" className="p-2 text-right text-muted-foreground">Delivery</td><td className="p-2 text-right">{money(order.delivery_charge)}</td></tr>
          <tr className="border-t text-base font-bold"><td colSpan="3" className="p-2 text-right">Total</td><td className="p-2 text-right">{money(order.total)}</td></tr>
        </tfoot>
      </table>
      <p className="mt-10 text-center text-sm text-muted-foreground">Thank you for shopping with us!</p>
    </main>
  );
}
