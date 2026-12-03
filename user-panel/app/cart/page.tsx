"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CartItem } from "../types";
import { readCart, updateCartQuantity } from "../lib/cart";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => setItems(readCart()), []);
  const refresh = () => setItems(readCart());
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return (
    <main className="container cart-page">
      <div className="shop-heading">
        <div>
          <p className="eyebrow">YOUR SELECTION</p>
          <h1>Your bag</h1>
          <p>
            {items.length} product{items.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>
      {!items.length ? (
        <section className="empty-state">
          <h2>Your bag is empty.</h2>
          <p>Explore the collection and add something you love.</p>
          <Link className="button" href="/shop">
            Browse products
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => (
              <article className="cart-row" key={item.id}>
                <img src={item.image} alt="" />
                <div>
                  <Link href={`/products/${item.slug}`}>
                    <h3>{item.name}</h3>
                  </Link>
                  <p>{item.category}</p>
                  <div className="quantity">
                    <button
                      aria-label="Decrease quantity"
                      onClick={() => {
                        updateCartQuantity(item.id, item.quantity - 1);
                        refresh();
                      }}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      aria-label="Increase quantity"
                      disabled={
                        item.stock !== undefined && item.quantity >= item.stock
                      }
                      onClick={() => {
                        updateCartQuantity(
                          item.id,
                          Math.min(
                            item.stock ?? Number.POSITIVE_INFINITY,
                            item.quantity + 1,
                          ),
                        );
                        refresh();
                      }}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="remove-cart-item"
                      onClick={() => {
                        updateCartQuantity(item.id, 0);
                        refresh();
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <strong>৳{(item.price * item.quantity).toFixed(2)}</strong>
              </article>
            ))}
          </div>
          <aside className="order-summary">
            <h2>Summary</h2>
            <div className="summary-total">
              <span>Total</span>
              <b>৳{subtotal.toFixed(2)}</b>
            </div>
            <Link className="button" href="/checkout">
              Continue to checkout
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
