"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Customer = { name: string; email: string };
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
