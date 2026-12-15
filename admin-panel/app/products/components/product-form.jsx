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
  images: [],
  optionsText: "",
  badge: "",
  featured: false,
};

const MAX_IMAGES = 8;

function compress(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(file.name + " is not a valid image."));
    };
    img.src = url;
  });
}

export default function ProductForm({ value, categories, onCancel, onSaved }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!value) return setForm(initial);
    let optionsText = "";
    try {
      optionsText = JSON.parse(value.options || "[]")
        .map((o) => o.name + ": " + o.values.join(", "))
        .join("\n");
    } catch {}
    setForm({ ...value, optionsText });
  }, [value]);
  if (!value)
    return (
      <div className="adm-panel">
        <p>Select a product to edit or click Add product.</p>
      </div>
    );
  const [imageError, setImageError] = useState("");
  const images = form.images || [];
  const addFiles = async (event) => {
    const files = [...event.target.files].filter((f) => f.type.startsWith("image/"));
    event.target.value = "";
    setImageError("");
    try {
      const room = MAX_IMAGES - images.length;
      if (files.length > room) setImageError("You can add up to " + MAX_IMAGES + " images.");
      const added = [];
      for (const file of files.slice(0, Math.max(0, room))) {
        const dataUrl = await compress(file);
        added.push({ key: crypto.randomUUID(), src: dataUrl, dataUrl });
      }
      setForm((current) => ({ ...current, images: [...(current.images || []), ...added] }));
    } catch (error) {
      setImageError(error.message);
    }
  };
  const makeMain = (index) =>
    setForm((current) => {
      const next = [...current.images];
      const [picked] = next.splice(index, 1);
      return { ...current, images: [picked, ...next] };
    });
  const removeImage = (index) =>
    setForm((current) => ({ ...current, images: current.images.filter((_, i) => i !== index) }));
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
        options: (form.optionsText || "")
          .split("\n")
          .map((line) => {
            const [name, ...rest] = line.split(":");
            return { name: (name || "").trim(), values: rest.join(":").split(",").map((v) => v.trim()).filter(Boolean) };
          })
          .filter((o) => o.name && o.values.length),
        images: images.map(({ id, dataUrl, url }) => (id ? { id } : dataUrl ? { dataUrl } : { url })),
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
      <div className="adm-field">
        Product images
        <label className="adm-upload">
          <input type="file" accept="image/*" multiple onChange={addFiles} hidden />
          <span>＋ Choose images</span>
          <small>{images.length}/{MAX_IMAGES} · the first image is the main image</small>
        </label>
        {imageError && <small className="adm-error">{imageError}</small>}
        {images.length > 0 && (
          <ul className="adm-thumbs">
            {images.map((image, index) => (
              <li key={image.key || image.id || image.src} className={index === 0 ? "main" : ""}>
                <img src={image.src} alt={"Product image " + (index + 1)} />
                {index === 0 ? (
                  <span className="adm-thumb-badge">Main</span>
                ) : (
                  <button type="button" className="adm-thumb-main" onClick={() => makeMain(index)}>Set main</button>
                )}
                <button type="button" className="adm-thumb-remove" aria-label="Remove image" onClick={() => removeImage(index)}>×</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <label className="adm-field">
        Options (optional, one per line)
        <textarea
          value={form.optionsText || ""}
          onChange={(e) => update("optionsText", e.target.value)}
          rows="3"
          placeholder={"Size: S, M, L, XL\nColor: Black, White"}
        />
        <small className="adm-muted">Customers pick one value per line, e.g. Size and Color.</small>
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
