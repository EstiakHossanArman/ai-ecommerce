"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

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

  if (loading) {
    return (
      <main className="container account-page">
        <p>Loading your account...</p>
      </main>
    );
  }

  if (!customer) {
    return (
      <main className="container account-page">
        <p className="eyebrow">YOUR SPACE</p>
        <h1>My account</h1>
        <p className="account-intro">
          Sign in to view your orders and delivery updates. Guest checkout is
          also available.
        </p>
        <div className="account-actions">
          <Link className="button" href="/login">
            Sign in
          </Link>
          <Link className="button outline-button" href="/register">
            Create account
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container account-page">
      <p className="eyebrow">YOUR SPACE</p>
      <h1>Welcome, {customer.name}</h1>
      <p className="account-intro">{customer.email}</p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="button outline-button account-signout"
        onClick={signOut}
      >
        Sign out
      </button>
      {notice && <p className="form-ok" role="status">{notice}</p>}
      <form className="profile-form" onSubmit={saveProfile}>
        <h2>Delivery details</h2>
        <div className="profile-grid">
          <label>Mobile<input name="phone" type="tel" defaultValue={customer.phone ?? ""} placeholder="01XXXXXXXXX" /></label>
          <label>City<input name="city" defaultValue={customer.city ?? ""} placeholder="Dhaka" /></label>
          <label className="wide">Address<input name="address" defaultValue={customer.address ?? ""} placeholder="House, road, area" /></label>
          <label>Postcode<input name="postcode" defaultValue={customer.postcode ?? ""} /></label>
        </div>
        <button className="button">Save details</button>
      </form>
      <section className="account-orders">
        <h2>Your orders</h2>
        {orders.length ? (
          orders.map((order) => (
            <article className="account-order" key={order.id}>
              <div>
                <strong>Order #NM-{String(order.id).padStart(4, "0")}</strong>
                <span>{new Date(order.created_at).toLocaleDateString()}</span>
              </div>
              <p>
                {order.items
                  .map((item) => `${item.product_name} × ${item.quantity}`)
                  .join(", ")}
              </p>
              <div>
                <span>
                  {order.status} · {order.payment_method} (
                  {order.payment_status})
                </span>
                <strong>৳{Number(order.total).toFixed(2)}</strong>
              </div>
              {order.tracking_code && <p>Tracking: {order.tracking_code}</p>}
              <div className="order-actions">
                <Link className="text-link" href="/track">Track ↗</Link>
                {order.status === "delivered" && (
                  <button type="button" className="text-link" onClick={() => requestReturn(order.id)}>Request return</button>
                )}
              </div>
            </article>
          ))
        ) : (
          <p className="account-intro">
            No orders yet. <Link href="/shop">Start shopping</Link>
          </p>
        )}
      </section>
    </main>
  );
}
