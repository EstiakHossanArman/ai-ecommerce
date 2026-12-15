"use client";

import { use, useEffect, useState } from "react";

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
  if (error) return <p className="adm-error" role="alert">{error}</p>;
  if (!order) return <p className="adm-loading">Loading invoice…</p>;
  const money = (n) => `৳${Number(n).toFixed(2)}`;
  return (
    <main className="invoice">
      <div className="invoice-actions">
        <button className="adm-btn" onClick={() => window.print()}>Print / Save as PDF</button>
      </div>
      <header>
        <div>
          <h1>Invoice</h1>
          <p>#NM-{String(order.id).padStart(4, "0")}</p>
        </div>
        <div className="right">
          <b>NextMerce</b>
          <p>{new Date(order.created_at).toLocaleDateString()}</p>
        </div>
      </header>
      <section className="invoice-meta">
        <div>
          <small>Bill to</small>
          <p><b>{order.customer_name}</b><br />{order.address}<br />{order.city} {order.postcode}<br />{order.phone}<br />{order.email}</p>
        </div>
        <div>
          <small>Payment</small>
          <p>{String(order.payment_method).toUpperCase()} · {order.payment_status}{order.payment_ref ? <><br />Txn: {order.payment_ref}</> : null}</p>
          {order.note && <><small>Note</small><p>{order.note}</p></>}
        </div>
      </section>
      <table>
        <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead>
        <tbody>
          {order.items.map((item, i) => (
            <tr key={i}>
              <td>{item.product_name}{item.variant ? ` (${item.variant})` : ""}</td>
              <td>{item.quantity}</td>
              <td>{money(item.unit_price)}</td>
              <td>{money(item.unit_price * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan="3">Subtotal</td><td>{money(order.subtotal)}</td></tr>
          {Number(order.discount_amount) > 0 && <tr><td colSpan="3">Discount{order.coupon_code ? ` (${order.coupon_code})` : ""}</td><td>−{money(order.discount_amount)}</td></tr>}
          <tr><td colSpan="3">Delivery</td><td>{money(order.delivery_charge)}</td></tr>
          <tr className="grand"><td colSpan="3">Total</td><td>{money(order.total)}</td></tr>
        </tfoot>
      </table>
      <p className="thanks">Thank you for shopping with us!</p>
    </main>
  );
}
