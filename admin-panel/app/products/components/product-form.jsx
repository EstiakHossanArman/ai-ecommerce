"use client";

import { useEffect, useState } from "react";
import { validateProduct } from "../schema/product.schema";

const initial = {
  name: "",
  category: "",
  price: "",
  comparePrice: "",
  stock: "",
  description: "",
  image: "",
  badge: "",
  featured: false,
};

export default function ProductForm({ value, categories, onCancel, onSaved }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  useEffect(() => setForm(value ? { ...value } : initial), [value]);
  if (!value)
    return (
      <div className="adm-panel">
        <p>Select a product to edit or click Add product.</p>
      </div>
    );
  const update = (field, next) =>
    setForm((current) => ({ ...current, [field]: next }));
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validateProduct(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      await onSaved({
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });
    } finally {
      setSaving(false);
    }
  };
  return (
    <form className="adm-panel adm-form" onSubmit={submit} noValidate>
      <h3>{value.id ? "Edit" : "Add"} product</h3>
      <label className="adm-field">
        Product name
        <input
          value={form.name || ""}
          onChange={(e) => update("name", e.target.value)}
          required
        />
        {errors.name && <small className="adm-error">{errors.name}</small>}
      </label>
      <label className="adm-field">
        Category
        <select
          value={form.category || categories[0] || ""}
          onChange={(e) => update("category", e.target.value)}
        >
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
        {errors.category && (
          <small className="adm-error">{errors.category}</small>
        )}
      </label>
      <label className="adm-field">
        Description
        <textarea
          value={form.description || ""}
          onChange={(e) => update("description", e.target.value)}
          rows="4"
        />
      </label>
      <label className="adm-field">
        Image URL
        <input
          value={form.image || ""}
          onChange={(e) => update("image", e.target.value)}
          type="url"
        />
      </label>
      <label className="adm-field">
        Badge
        <input
          value={form.badge || ""}
          onChange={(e) => update("badge", e.target.value)}
          maxLength="80"
        />
      </label>
      <label className="adm-field adm-checkbox-field">
        <input
          type="checkbox"
          checked={Boolean(form.featured)}
          onChange={(e) => update("featured", e.target.checked)}
        />
        Feature this product on the storefront
      </label>
      <label className="adm-field">
        Price (BDT)
        <input
          type="number"
          min="0"
          value={form.price ?? ""}
          onChange={(e) => update("price", e.target.value)}
          required
        />
        {errors.price && <small className="adm-error">{errors.price}</small>}
      </label>
      <label className="adm-field">
        Compare-at price (optional)
        <input
          type="number"
          min={form.price || "0"}
          value={form.comparePrice ?? ""}
          onChange={(e) => update("comparePrice", e.target.value)}
        />
        {errors.comparePrice && (
          <small className="adm-error">{errors.comparePrice}</small>
        )}
      </label>
      <label className="adm-field">
        Stock
        <input
          type="number"
          min="0"
          value={form.stock ?? ""}
          onChange={(e) => update("stock", e.target.value)}
          required
        />
        {errors.stock && <small className="adm-error">{errors.stock}</small>}
      </label>
      <div>
        <button className="adm-btn" disabled={saving}>
          {saving ? "Saving..." : "Save product"}
        </button>{" "}
        <button className="adm-btn outline" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
