"use client";

import { useEffect, useMemo, useState } from "react";
import ProductForm from "./components/product-form";
import ProductTable from "./components/product-table";
import {
  deleteProduct,
  getProducts,
  saveProduct,
} from "./services/product.service";
import AdminShell from "../admin/components/admin-shell";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(["Tech", "Home", "Lifestyle"]);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getProducts();
      setProducts(result.data || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetch("/api/categories", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.message || "Categories could not be loaded.");
        const names = result.data.map((category) => category.name);
        if (names.length) setCategories(names);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);
  useEffect(() => {
    load();
  }, []);
  const filtered = useMemo(
    () =>
      products.filter((product) =>
        product.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [products, query],
  );
  const save = async (payload) => {
    try {
      const product = await saveProduct(payload);
      setProducts((current) => [
        product,
        ...current.filter((item) => item.id !== product.id),
      ]);
      setEditing(null);
      setNotice("Product saved successfully.");
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    }
  };
  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await deleteProduct(product.id);
      setProducts((current) =>
        current.filter((item) => item.id !== product.id),
      );
      setNotice("Product deleted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };
  return (
    <AdminShell>
      <div className="adm-module">
        <div className="adm-pagehead">
          <div>
            <small>Admin / Products</small>
            <h1>Products</h1>
            <p className="adm-muted">Manage your store catalogue.</p>
          </div>
          <button className="adm-btn" onClick={() => setEditing({})}>
            + Add product
          </button>
        </div>
        <div className="adm-toolbar">
          <input
            aria-label="Search products"
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="adm-btn outline" onClick={load} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
        {notice && (
          <p className="adm-success" role="status">
            {notice}
          </p>
        )}
        {error && (
          <p className="adm-error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <div className="adm-panel adm-loading">Loading products...</div>
        ) : (
          <ProductTable rows={filtered} onEdit={setEditing} onDelete={remove} />
        )}
        {editing && (
          <>
            <button
              className="adm-drawer-backdrop"
              type="button"
              aria-label="Close product form"
              onClick={() => setEditing(null)}
            />
            <aside
              className="adm-drawer"
              role="dialog"
              aria-modal="true"
              aria-label={`${editing.id ? "Edit" : "Add"} product`}
            >
              <ProductForm
                value={editing}
                categories={categories}
                onCancel={() => setEditing(null)}
                onSaved={save}
              />
            </aside>
          </>
        )}
      </div>
    </AdminShell>
  );
}
