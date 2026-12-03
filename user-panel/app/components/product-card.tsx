"use client";
import Link from "next/link";
import { Product } from "../types";
import { addToCart } from "../lib/cart";
import { useEffect, useState } from "react";

export default function ProductCard({
  product,
  onWishlistChange,
}: {
  product: Product;
  onWishlistChange?: (saved: boolean) => void;
}) {
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    try {
      const ids = JSON.parse(
        localStorage.getItem("nextmerce-wishlist") || "[]",
      ) as number[];
      setSaved(ids.includes(product.id));
    } catch {
      setSaved(false);
    }
  }, [product.id]);
  const add = () => {
    if (product.stock === 0) return;
    addToCart(product);
    setAdded(true);
  };
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-image">
        {product.image && <img src={product.image} alt={product.name} />}
        {product.badge && <span className="badge">{product.badge}</span>}
      </Link>
      <div className="product-info">
        <div className="rating">
          ★ {product.rating} <span>({product.reviews})</span>
        </div>
        <Link href={`/products/${product.slug}`}>
          <h3>{product.name}</h3>
        </Link>
        <p className="price">
          ৳{product.price.toFixed(2)}{" "}
          {product.comparePrice && (
            <del>৳{product.comparePrice.toFixed(2)}</del>
          )}
        </p>
        <button
          className="save-button"
          aria-pressed={saved}
          onClick={() => {
            const ids = JSON.parse(
              localStorage.getItem("nextmerce-wishlist") || "[]",
            ) as number[];
            const next = ids.includes(product.id)
              ? ids.filter((id) => id !== product.id)
              : [...ids, product.id];
            localStorage.setItem("nextmerce-wishlist", JSON.stringify(next));
            const isSaved = next.includes(product.id);
            setSaved(isSaved);
            onWishlistChange?.(isSaved);
          }}
        >
          {saved ? "♥ Saved" : "♡ Save for later"}
        </button>
        <button
          className="add-button"
          onClick={add}
          disabled={product.stock === 0}
        >
          {product.stock === 0
            ? "Out of stock"
            : added
              ? "Added to bag"
              : "Add to bag"}{" "}
          <span>＋</span>
        </button>
      </div>
    </article>
  );
}
