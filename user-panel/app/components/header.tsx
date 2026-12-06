"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { readCart } from "../lib/cart";

export default function Header() {
  const [count, setCount] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category");
  const isShopActive = pathname === "/shop" && !activeCategory;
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
          <Link className={isShopActive ? "active" : ""} aria-current={isShopActive ? "page" : undefined} href="/shop">
            Shop
          </Link>
          <Link className={pathname === "/wishlist" ? "active" : ""} aria-current={pathname === "/wishlist" ? "page" : undefined} href="/wishlist">
            Wishlist
          </Link>
          {[
            ["Tech", "/shop?category=Tech"],
            ["Home", "/shop?category=Home"],
            ["Lifestyle", "/shop?category=Lifestyle"],
          ].map(([name, href]) => {
            const active = pathname === "/shop" && activeCategory === name;
            return (
              <Link key={name} className={active ? "active" : ""} aria-current={active ? "page" : undefined} href={href}>
                {name}
              </Link>
            );
          })}
        </nav>
        <form
          className="nav-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const query = String(form.get("q") || "").trim();
            router.replace(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
          }}
        >
          <input
            name="q"
            type="search"
            placeholder="Search products or categories"
            aria-label="Search products or categories"
          />
          <button type="submit" aria-label="Submit search">
            Search
          </button>
        </form>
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
