"use client";
import Link from "next/link";
import { Product } from "../types";
import { addToCart, setDirectOrder } from "../lib/cart";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Heart, ShoppingBag, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function ProductCard({ product, onWishlistChange }: { product: Product; onWishlistChange?: (saved: boolean) => void }) {
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("nextmerce-wishlist") || "[]") as number[];
      setSaved(ids.includes(product.id));
    } catch {
      setSaved(false);
    }
  }, [product.id]);
  const order = () => {
    if (product.stock === 0) return;
    setDirectOrder(product, 1);
    router.push("/checkout?direct=1");
  };
  const toggle = () => {
    const ids = JSON.parse(localStorage.getItem("nextmerce-wishlist") || "[]") as number[];
    const next = ids.includes(product.id) ? ids.filter((id) => id !== product.id) : [...ids, product.id];
    localStorage.setItem("nextmerce-wishlist", JSON.stringify(next));
    const isSaved = next.includes(product.id);
    setSaved(isSaved);
    onWishlistChange?.(isSaved);
  };
  return (
    <Card className="group gap-0 overflow-hidden p-0 transition-all hover:-translate-y-1 hover:shadow-xl">
      <div className="relative">
        <Link href={`/products/${product.slug}`} className="block aspect-square overflow-hidden bg-secondary">
          {product.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
          )}
        </Link>
        {product.badge && <Badge className="absolute left-3 top-3 bg-[#c86542] text-white">{product.badge}</Badge>}
        <Button
          type="button"
          size="icon"
          variant="secondary"
          aria-pressed={saved}
          aria-label={saved ? "Remove from wishlist" : "Save for later"}
          onClick={toggle}
          className="absolute right-3 top-3 rounded-full bg-background/90 shadow-sm backdrop-blur"
        >
          <Heart className={cn(saved && "fill-[#c86542] text-[#c86542]")} />
        </Button>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="size-3.5 fill-amber-400 text-amber-400" /> {product.rating} <span>({product.reviews})</span>
        </div>
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 font-semibold leading-snug">{product.name}</h3>
        </Link>
        <p className="mt-auto flex items-baseline gap-2">
          <span className="text-lg font-bold">৳{product.price.toFixed(2)}</span>
          {product.comparePrice && <del className="text-sm text-muted-foreground">৳{product.comparePrice.toFixed(2)}</del>}
        </p>
        <div className="flex gap-2">
          <Button onClick={order} disabled={product.stock === 0} className="flex-1 rounded-full">
            {product.stock === 0 ? "Out of stock" : <>Order now <ArrowRight /></>}
          </Button>
          <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label="Add to cart" disabled={product.stock === 0 || Boolean(product.options?.length)} title={product.options?.length ? "Choose options on the product page" : "Add to cart"}
            onClick={() => { addToCart(product, 1); toast.success("Added to cart"); }}><ShoppingBag /></Button>
        </div>
      </div>
    </Card>
  );
}
