"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminShell from "./admin/components/admin-shell";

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
        const results = await Promise.all(
          responses.map(async (response) => ({
            ok: response.ok,
            body: await response.json(),
          })),
        );
        const failed = results.find((result) => !result.ok);
        if (failed)
          throw new Error(
            failed.body.message || "Dashboard data could not be loaded.",
          );
        setSummary(results[0].body.data);
        setOrders(results[1].body.data.slice(0, 6));
        setProducts(
          results[2].body.data.filter((product) => Number(product.stock) < 5),
        );
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Dashboard data could not be loaded.",
        );
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  return (
    <AdminShell>
      <div className="adm-module">
        <div className="adm-pagehead">
          <div>
            <small>Admin / Overview</small>
            <h1>Dashboard</h1>
            <p className="adm-muted">
              Live store performance and recent activity.
            </p>
          </div>
          <Link className="adm-btn outline" href="/reports">
            View reports
          </Link>
        </div>
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <section className="adm-kpis" aria-label="Store overview">
          <article className="adm-kpi">
            <small>Revenue</small>
            <b>{loading ? "—" : money(summary?.revenue)}</b>
            <em>Excludes cancelled orders</em>
          </article>
          <article className="adm-kpi">
            <small>Orders</small>
            <b>
              {loading ? "—" : Number(summary?.orders || 0).toLocaleString()}
            </b>
            <em>All time</em>
          </article>
          <article className="adm-kpi">
            <small>Average order</small>
            <b>{loading ? "—" : money(summary?.average_order)}</b>
            <em>Excludes cancelled orders</em>
          </article>
          <article className="adm-kpi">
            <small>Low stock</small>
            <b>
              {loading ? "—" : Number(summary?.low_stock || 0).toLocaleString()}
            </b>
            <em>Fewer than 5 units</em>
          </article>
        </section>
        <div className="adm-grid2">
          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2>Recent orders</h2>
              <Link href="/orders">Manage orders</Link>
            </div>
            <div className="adm-table">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.customer}</td>
                      <td>{money(order.total)}</td>
                      <td>{order.status}</td>
                    </tr>
                  ))}
                  {!loading && !orders.length && (
                    <tr>
                      <td colSpan="4">No orders yet.</td>
                    </tr>
                  )}
                  {loading && (
                    <tr>
                      <td colSpan="4">Loading orders...</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          <section className="adm-panel">
            <div className="adm-panel-head">
              <h2>Low stock products</h2>
              <Link href="/inventory">Manage inventory</Link>
            </div>
            <div className="adm-table">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Remaining</th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 8).map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>{product.stock}</td>
                    </tr>
                  ))}
                  {!loading && !products.length && (
                    <tr>
                      <td colSpan="3">No low-stock products.</td>
                    </tr>
                  )}
                  {loading && (
                    <tr>
                      <td colSpan="3">Loading inventory...</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
