"use client";
import { Product } from "../types";
import Link from "next/link";
import { useState } from "react";
import ProductCard from "./product-card";
import { addToCart } from "../lib/cart";
export default function ProductDetail({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = () => {
    if (product.stock === 0) return;
    addToCart(product, qty);
    setAdded(true);
  };
  return (
    <main className="container detail">
      <Link href="/shop" className="back-link">
        ← Back to shop
      </Link>
      <div className="detail-grid">
        <div className="detail-image">
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <span>Image unavailable</span>
          )}
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <div className="rating">
            ★ {product.rating} <span>{product.reviews} reviews</span>
          </div>
          <p className="detail-price">
            ৳{product.price.toFixed(2)}{" "}
            {product.comparePrice && (
              <del>৳{product.comparePrice.toFixed(2)}</del>
            )}
          </p>
          <p className="detail-description">{product.description}</p>
          {product.stock !== undefined && (
            <p className="detail-stock" role="status">
              {product.stock > 0
                ? `${product.stock} in stock`
                : "Currently out of stock"}
            </p>
          )}
          <div className="purchase">
            <div className="quantity">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty <= 1}
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={product.stock !== undefined && qty >= product.stock}
                onClick={() =>
                  setQty((current) =>
                    Math.min(
                      product.stock ?? Number.POSITIVE_INFINITY,
                      current + 1,
                    ),
                  )
                }
              >
                ＋
              </button>
            </div>
            <button
              className="button"
              onClick={add}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? "Out of stock" : "Add to bag"}
            </button>
          </div>
          {added && (
            <p className="cart-feedback" role="status" aria-live="polite">
              {qty} {qty === 1 ? "item" : "items"} added to your bag.
            </p>
          )}
          <div className="details-list">
            <p>✓ Delivery charge shown at checkout</p>
            <p>✓ 30-day easy returns</p>
            <p>✓ Secure checkout</p>
          </div>
        </div>
      </div>
      <section className="related-products">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOU MAY ALSO LIKE</p>
            <h2>Related products</h2>
          </div>
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="text-link"
          >
            Shop {product.category} ↗
          </Link>
        </div>
        <div className="product-grid">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
