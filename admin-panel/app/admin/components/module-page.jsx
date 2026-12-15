"use client";

import { useEffect, useMemo, useState } from "react";
import AdminShell from "./admin-shell";
import Pagination from "./pagination";

const config = {
  Orders: {
    endpoint: "orders",
    fields: [
      {
        name: "status",
        label: "Order status",
        type: "select",
        options: ["pending", "processing", "shipped", "delivered", "cancelled", "return_requested", "returned", "refunded"],
      },
      {
        name: "payment_status",
        label: "Payment status",
        type: "select",
        options: ["pending", "paid", "failed", "refund_required", "refunded"],
        required: false,
      },
      { name: "tracking_code", label: "Tracking code", required: false },
    ],
    editOnly: true,
  },
  Customers: {
    endpoint: "customers",
    fields: [
      {
        name: "status",
        label: "Account status",
        type: "select",
        options: ["Active", "Inactive"],
      },
    ],
    editOnly: true,
  },
  Payments: { endpoint: "payments" },
  Reports: { endpoint: "reports" },
  Categories: {
    endpoint: "categories",
    fields: [{ name: "name", label: "Category name" }],
  },
  Coupons: {
    endpoint: "coupons",
    fields: [
      { name: "code", label: "Coupon code" },
      { name: "discount", label: "Discount %", type: "number" },
      {
        name: "expires_at",
        label: "Expires at",
        type: "datetime-local",
        required: false,
      },
      {
        name: "status",
        label: "Status",
        type: "select",
        options: ["Active", "Inactive"],
        required: false,
      },
    ],
    editable: true,
  },
  Inventory: {
    endpoint: "inventory",
    fields: [{ name: "stock", label: "Stock", type: "number" }],
    editOnly: true,
  },
  Settings: {
    endpoint: "settings",
    fields: [
      { name: "store_name", label: "Store name" },
      { name: "delivery_charge", label: "Delivery charge — inside Dhaka", type: "number" },
      { name: "delivery_charge_outside", label: "Delivery charge — outside Dhaka", type: "number" },
      { name: "bkash_number", label: "bKash number (for customers to pay)", required: false },
      { name: "nagad_number", label: "Nagad number (for customers to pay)", required: false },
    ],
  },
};

export default function ModulePage({
  title,
  description,
  columns = [],
  rows = [],
  empty = "No records available.",
}) {
  const settings = config[title];
  const [items, setItems] = useState(rows);
  const [loading, setLoading] = useState(Boolean(settings));
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = title === "Settings" || title === "Reports" ? 0 : 8;

  const load = async () => {
    if (!settings) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/${settings.endpoint}`, {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Could not load data.");
      setItems(title === "Settings" ? [result.data] : result.data || []);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load data.",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [title]);

  useEffect(() => {
    setPage(1);
  }, [title, items.length]);

  const pageCount = pageSize ? Math.max(1, Math.ceil(items.length / pageSize)) : 1;
  const visibleItems = pageSize
    ? items.slice((page - 1) * pageSize, page * pageSize)
    : items;

  const tableRows = useMemo(() => {
    if (title === "Settings" && items[0])
      return settings.fields.map((field) => [
        field.label,
        items[0][field.name] ?? "",
      ]);
    if (title === "Reports" && items[0]) return Object.entries(items[0]);
    if (title === "Inventory")
      return visibleItems.map((item) => [
        item.product || item.name,
        item.stock,
        item.status,
      ]);
    if (title === "Categories")
      return visibleItems.map((item) => [
        item.name,
        item.product_count ?? 0,
        item.status,
      ]);
    if (title === "Coupons")
      return visibleItems.map((item) => [
        item.code,
        `${item.discount}%`,
        item.status || "Active",
      ]);
    if (title === "Customers")
      return visibleItems.map((item) => [
        item.name || item.email,
        item.orders ?? 0,
        item.status || "Active",
      ]);
    if (title === "Orders")
      return visibleItems.map((item) => [
        item.id,
        `${item.customer}${item.phone ? ` · ${item.phone}` : ""}`,
        `৳${Number(item.total).toFixed(2)}`,
        `${item.status.replace("_", " ")} · ${item.payment_method}${item.payment_ref ? ` (${item.payment_ref})` : ""}: ${item.payment_status}`,
      ]);
    if (title === "Payments")
      return visibleItems.map((item) => [
        item.order_id,
        item.method,
        item.amount,
        item.status,
      ]);
    return items;
  }, [items, title, settings, visibleItems]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const method =
      title === "Inventory" ||
      title === "Orders" ||
      title === "Customers" ||
      (title === "Coupons" && editing?.id)
        ? "PATCH"
        : title === "Settings" || editing?.id
          ? "PUT"
          : "POST";
    const payload =
      title === "Inventory"
        ? { id: editing.id, stock: Number(data.stock) }
        : title === "Orders"
          ? {
              id: editing.id,
              status: data.status,
              tracking_code: data.tracking_code,
              payment_status: data.payment_status,
            }
          : title === "Customers"
            ? { id: editing.id, status: data.status }
            : title === "Coupons"
              ? {
                  id: editing.id,
                  code: String(data.code || "").toUpperCase(),
                  discount: Number(data.discount),
                  expires_at: data.expires_at,
                  status: data.status,
                }
              : data;
    try {
      const response = await fetch(`/api/${settings.endpoint}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Could not save changes.");
      setEditing(null);
      await load();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not save changes.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      <div className="adm-module">
        <div className="adm-pagehead">
          <div>
            <h1>{title}</h1>
            <p className="adm-muted">{description}</p>
          </div>
          <div className="adm-page-actions">
            {settings && !settings.editOnly && (
              <button className="adm-btn" onClick={() => setEditing({})}>
                + Add{" "}
                {title === "Settings"
                  ? "setting"
                  : title.slice(0, -1).toLowerCase()}
              </button>
            )}
            {title === "Orders" && (
              <a className="adm-btn outline" href="/api/orders/export" download>
                Export CSV
              </a>
            )}
            <button
              className="adm-btn outline"
              onClick={load}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        <section className="adm-table">
          <table>
            <thead>
              <tr>
                {(title === "Settings" ? ["Setting", "Value"] : columns).map(
                  (column) => (
                    <th key={column}>{column}</th>
                  ),
                )}
                {(settings?.editOnly || settings?.editable) && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="adm-loading" colSpan={columns.length + 1}>
                    Loading...
                  </td>
                </tr>
              ) : tableRows.length ? (
                tableRows.map((row, index) => (
                  <tr key={index}>
                    {Array.isArray(row) ? (
                      row.map((cell, cellIndex) => (
                        <td key={cellIndex}>{String(cell ?? "")}</td>
                      ))
                    ) : (
                      <td>{String(row)}</td>
                    )}
                    {(settings?.editOnly || settings?.editable) && (
                      <td>
                        <button
                          className="adm-btn outline small"
                          onClick={() =>
                            setEditing({
                              ...visibleItems[index],
                              expires_at: visibleItems[index].expires_at
                                ? new Date(visibleItems[index].expires_at)
                                    .toISOString()
                                    .slice(0, 16)
                                : "",
                            })
                          }
                        >
                          {title === "Inventory" ? "Edit stock" : "Edit"}
                        </button>
                        {title === "Orders" && (
                          <a
                            className="adm-btn outline small"
                            href={`/orders/${String(visibleItems[index].id).replace(/\D/g, "")}/invoice`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Invoice
                          </a>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="adm-empty" colSpan={columns.length || 1}>
                    {empty}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
        <Pagination
          page={page}
          pageCount={pageCount}
          total={items.length}
          onChange={setPage}
        />
        {editing && settings && (
          <>
            <button
              className="adm-drawer-backdrop"
              type="button"
              aria-label="Close form"
              onClick={() => setEditing(null)}
            />
            <aside className="adm-drawer" role="dialog" aria-modal="true">
              <form className="adm-panel adm-form" onSubmit={save}>
                <h3>
                  {editing.id ? "Edit" : "Add"}{" "}
                  {title === "Settings"
                    ? "settings"
                    : title.slice(0, -1).toLowerCase()}
                </h3>
                {settings.fields.map((field) => (
                  <label className="adm-field" key={field.name}>
                    {field.label}
                    {field.type === "select" ? (
                      <select
                        name={field.name}
                        defaultValue={editing[field.name] ?? field.options[0]}
                        required={field.required !== false}
                      >
                        {field.options.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        name={field.name}
                        type={field.type || "text"}
                        defaultValue={editing[field.name] ?? ""}
                        required={field.required !== false}
                      />
                    )}
                  </label>
                ))}
                <div>
                  <button className="adm-btn" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                  </button>{" "}
                  <button
                    className="adm-btn outline"
                    type="button"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </aside>
          </>
        )}
      </div>
    </AdminShell>
  );
}
