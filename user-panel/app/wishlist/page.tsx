"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "../components/product-card";
import { Product } from "../types";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <main className="mx-auto w-[min(1200px,calc(100%-32px))] py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">SAVED FOR LATER</p>
        <h1 className="mt-1 font-serif text-4xl">Wishlist</h1>
        <p className="text-muted-foreground">{saved.length} saved product{saved.length === 1 ? "" : "s"}</p>
        {error && <p className="mt-3 text-sm text-destructive" role="alert">{error}</p>}
      </div>
      {saved.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} onWishlistChange={(isSaved) => { if (!isSaved) setIds((c) => c.filter((id) => id !== product.id)); }} />
          ))}
        </div>
      ) : (
        <section className="rounded-xl border border-dashed py-20 text-center">
          <Heart className="mx-auto mb-3 size-8 text-muted-foreground" />
          <h2 className="font-serif text-2xl">Nothing saved yet.</h2>
          <p className="mt-2 text-muted-foreground">Tap the heart on a product to keep it here.</p>
          <Button asChild className="mt-6 rounded-full"><Link href="/shop">Explore products</Link></Button>
        </section>
      )}
    </main>
  );
}
