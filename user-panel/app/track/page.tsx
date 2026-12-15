"use client";
import { useState } from "react";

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
    <main className="container track-page">
      <p className="eyebrow">ORDER TRACKING</p>
      <h1>Where is my order?</h1>
      <form className="track-form" onSubmit={submit}>
        <label>Order number<input name="orderId" required placeholder="#NM-0012" /></label>
        <label>Mobile number<input name="phone" type="tel" required placeholder="01XXXXXXXXX" /></label>
        <button className="button" disabled={busy}>{busy ? "Checking..." : "Track order"}</button>
      </form>
      {error && <p role="alert" className="form-error">{error}</p>}
      {order && (
        <section className="track-card">
          <header>
            <h2>#NM-{String(order.id).padStart(4, "0")}</h2>
            <span className={`status-pill s-${order.status}`}>{order.status.replace("_", " ")}</span>
          </header>
          {closed ? (
            <p className="muted-text">This order is <b>{order.status.replace("_", " ")}</b>. Contact support if you have questions.</p>
          ) : (
            <ol className="timeline">
              {STEPS.map((name, index) => (
                <li key={name} className={index <= step ? "done" : ""}><i>{index < step ? "✓" : index + 1}</i><span>{LABEL[name]}</span></li>
              ))}
            </ol>
          )}
          {order.tracking_code && <p>Courier tracking code: <b>{order.tracking_code}</b></p>}
          <p className="muted-text">Payment: {order.payment_method.toUpperCase()} · {order.payment_status}</p>
          <ul className="track-items">
            {order.items.map((item, i) => (
              <li key={i}><span>{item.product_name}{item.variant ? ` (${item.variant})` : ""} × {item.quantity}</span><b>৳{(Number(item.unit_price) * item.quantity).toFixed(2)}</b></li>
            ))}
            <li><span>Delivery</span><b>৳{Number(order.delivery_charge).toFixed(2)}</b></li>
            {Number(order.discount_amount) > 0 && <li><span>Discount</span><b>−৳{Number(order.discount_amount).toFixed(2)}</b></li>}
            <li className="total"><span>Total</span><b>৳{Number(order.total).toFixed(2)}</b></li>
          </ul>
        </section>
      )}
    </main>
  );
}
