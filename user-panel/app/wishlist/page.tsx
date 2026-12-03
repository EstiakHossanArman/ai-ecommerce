"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "../components/product-card";
import { Product } from "../types";

export default function WishlistPage() {
  const [ids, setIds] = useState<number[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      setIds(JSON.parse(localStorage.getItem("nextmerce-wishlist") || "[]"));
    } catch {
      setIds([]);
    }
    fetch("/api/products", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.message || "Could not load products.");
        }
        setProducts(result.products);
      })
      .catch((requestError) => {
        setProducts([]);
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not load products.",
        );
      });
  }, []);
  const saved = products.filter((product) => ids.includes(product.id));
  return (
    <main className="container shop-page">
      <div className="shop-heading">
        <div>
          <p className="eyebrow">SAVED FOR LATER</p>
          <h1>Wishlist</h1>
          <p>
            {saved.length} saved product{saved.length === 1 ? "" : "s"}
          </p>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </div>
      {saved.length ? (
        <div className="product-grid">
          {saved.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onWishlistChange={(isSaved) => {
                if (!isSaved) {
                  setIds((current) =>
                    current.filter((productId) => productId !== product.id),
                  );
                }
              }}
            />
          ))}
        </div>
      ) : (
        <section className="empty-state">
          <h2>Nothing saved yet.</h2>
          <p>Tap the heart on a product to keep it here.</p>
          <Link className="button" href="/shop">
            Explore products
          </Link>
        </section>
      )}
    </main>
  );
}
