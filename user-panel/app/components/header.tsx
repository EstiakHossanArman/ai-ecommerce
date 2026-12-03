"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { readCart } from "../lib/cart";

export default function Header() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const sync = () =>
      setCount(readCart().reduce((count, item) => count + item.quantity, 0));
    sync();
    window.addEventListener("cart-updated", sync);
    return () => window.removeEventListener("cart-updated", sync);
  }, []);
  return (
    <header className="header">
      <div className="container nav">
        <Link href="/" className="brand">
          next<span>merce</span>
        </Link>
        <nav>
          <Link href="/shop">Shop</Link>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/shop?category=Tech">Tech</Link>
          <Link href="/shop?category=Home">Home</Link>
          <Link href="/shop?category=Lifestyle">Lifestyle</Link>
        </nav>
        <div className="nav-actions">
          <Link href="/shop" aria-label="Search">
            ⌕
          </Link>
          <Link href="/account" aria-label="Account">
            Account
          </Link>
          <Link href="/cart" className="cart-link">
            Bag <b>{count}</b>
          </Link>
        </div>
      </div>
    </header>
  );
}
