"use client";
import { Product } from "../types";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Minus, ShoppingBag, Plus, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useState } from "react";
import ProductCard from "./product-card";
import Reviews from "./reviews";
import { useRouter } from "next/navigation";
import { addToCart, setDirectOrder } from "../lib/cart";
export default function ProductDetail({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const [qty, setQty] = useState(1);
  const router = useRouter();
  const gallery = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];
  const [active, setActive] = useState(0);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [optionError, setOptionError] = useState("");
  const variantOf = () => {
    const missing = product.options?.find((option) => !choice[option.name]);
    if (missing) { setOptionError(`Please choose a ${missing.name.toLowerCase()}.`); return null; }
    return (product.options ?? []).map((option) => `${option.name}: ${choice[option.name]}`).join(", ");
  };
  const cart = () => {
    if (product.stock === 0) return;
    const variant = variantOf();
    if (variant === null) return;
    addToCart(product, qty, variant);
    toast.success("Added to cart");
  };
  const add = () => {
    if (product.stock === 0) return;
    const missing = product.options?.find((option) => !choice[option.name]);
    if (missing) {
      setOptionError(`Please choose a ${missing.name.toLowerCase()}.`);
      return;
    }
    const variant = (product.options ?? []).map((option) => `${option.name}: ${choice[option.name]}`).join(", ");
    setDirectOrder(product, qty, variant);
    router.push("/checkout?direct=1");
  };
  return (
    <main className="mx-auto w-[min(1200px,calc(100%-32px))] py-8">
      <Button asChild variant="ghost" size="sm" className="mb-6"><Link href="/shop"><ArrowLeft /> Back to shop</Link></Button>
      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-2xl border bg-secondary">
            {gallery[active] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={gallery[active]} src={gallery[active]} alt={product.name} className="size-full object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-muted-foreground">Image unavailable</span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="Product images">
              {gallery.map((src, index) => (
                <button key={src} type="button" role="tab" aria-selected={index === active} aria-label={`Show image ${index + 1}`}
                  className={cn("size-20 shrink-0 overflow-hidden rounded-lg border-2 transition", index === active ? "border-foreground" : "border-transparent opacity-70 hover:opacity-100")}
                  onClick={() => setActive(index)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-5">
          <Badge variant="secondary">{product.category}</Badge>
          <h1 className="font-serif text-4xl leading-tight">{product.name}</h1>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Star className="size-4 fill-amber-400 text-amber-400" /> {product.rating} <span>· {product.reviews} reviews</span>
          </div>
          <p className="flex items-baseline gap-3">
            <span className="text-3xl font-bold">৳{product.price.toFixed(2)}</span>
            {product.comparePrice && <del className="text-lg text-muted-foreground">৳{product.comparePrice.toFixed(2)}</del>}
          </p>
          <p className="text-muted-foreground">{product.description}</p>
          {product.stock !== undefined && (
            <Badge role="status" variant="outline" className={product.stock > 0 ? "border-green-300 text-green-700" : "border-destructive/40 text-destructive"}>
              {product.stock > 0 ? `${product.stock} in stock` : "Currently out of stock"}
            </Badge>
          )}
          {product.options?.map((option) => (
            <div key={option.name} role="radiogroup" aria-label={option.name} className="space-y-2">
              <p className="text-sm font-medium">{option.name}{choice[option.name] && <span className="text-muted-foreground">: {choice[option.name]}</span>}</p>
              <div className="flex flex-wrap gap-2">
                {option.values.map((value) => (
                  <Button key={value} type="button" role="radio" aria-checked={choice[option.name] === value} size="sm"
                    variant={choice[option.name] === value ? "default" : "outline"}
                    onClick={() => { setChoice((c) => ({ ...c, [option.name]: value })); setOptionError(""); }}>
                    {value}
                  </Button>
                ))}
              </div>
            </div>
          ))}
          {optionError && <p className="text-sm text-destructive" role="alert">{optionError}</p>}
          <div className="flex items-center gap-4">
            <div className="flex items-center rounded-full border">
              <Button type="button" variant="ghost" size="icon" className="rounded-full" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(Math.max(1, qty - 1))}><Minus /></Button>
              <span className="w-8 text-center font-medium">{qty}</span>
              <Button type="button" variant="ghost" size="icon" className="rounded-full" aria-label="Increase quantity" disabled={product.stock !== undefined && qty >= product.stock}
                onClick={() => setQty((c) => Math.min(product.stock ?? Number.POSITIVE_INFINITY, c + 1))}><Plus /></Button>
            </div>
            <Button size="lg" variant="outline" className="rounded-full" onClick={cart} disabled={product.stock === 0}><ShoppingBag /> Add to cart</Button>
            <Button size="lg" className="flex-1 rounded-full" onClick={add} disabled={product.stock === 0}>
              {product.stock === 0 ? "Out of stock" : <>Order now <ArrowRight /></>}
            </Button>
          </div>
          <Separator />
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[[Truck, "Delivery charge shown at checkout"], [RotateCcw, "30-day easy returns"], [ShieldCheck, "Secure checkout"]].map(([Icon, text]) => {
              const I = Icon as typeof Truck;
              return <li key={text as string} className="flex items-center gap-2"><I className="size-4 text-[#c86542]" /> {text as string}</li>;
            })}
          </ul>
        </div>
      </div>
      <Reviews productId={product.id} />
      <section className="mt-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">YOU MAY ALSO LIKE</p>
            <h2 className="mt-1 font-serif text-3xl">Related products</h2>
          </div>
          <Button asChild variant="link"><Link href={`/shop?category=${encodeURIComponent(product.category)}`}>Shop {product.category} <ArrowUpRight /></Link></Button>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {relatedProducts.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>
    </main>
  );
}
