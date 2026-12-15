"use client";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/hooks/use-cart";
import { removeFromCart, updateCartQuantity } from "../lib/cart";

export default function CartSheet() {
  const { items, count, subtotal } = useCart();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Cart, ${count} items`}>
          <ShoppingBag />
          {count > 0 && <Badge className="absolute -right-1 -top-1 size-5 justify-center rounded-full bg-[#c86542] p-0 text-[10px] text-white">{count}</Badge>}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Your cart ({count})</SheetTitle>
          <SheetDescription className="sr-only">Items in your shopping cart</SheetDescription>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center text-muted-foreground">
            <ShoppingBag className="size-10" />
            <p>Your cart is empty.</p>
            <SheetClose asChild><Button asChild variant="outline" className="rounded-full"><Link href="/shop">Start shopping</Link></Button></SheetClose>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-4 overflow-y-auto px-4">
              {items.map((item) => {
                const variant = item.variant ?? "";
                return (
                  <li key={`${item.id}-${variant}`} className="flex gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt="" loading="lazy" decoding="async" className="size-20 rounded-lg border object-cover" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <Link href={`/products/${item.slug}`} className="line-clamp-1 text-sm font-medium">{item.name}</Link>
                      {variant && <span className="text-xs text-muted-foreground">{variant}</span>}
                      <span className="text-sm font-semibold">৳{(item.price * item.quantity).toFixed(2)}</span>
                      <div className="mt-auto flex items-center gap-1">
                        <Button variant="outline" size="icon" className="size-7" aria-label="Decrease" onClick={() => updateCartQuantity(item.id, item.quantity - 1, variant)}><Minus /></Button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <Button variant="outline" size="icon" className="size-7" aria-label="Increase" disabled={item.stock !== undefined && item.quantity >= item.stock} onClick={() => updateCartQuantity(item.id, item.quantity + 1, variant)}><Plus /></Button>
                        <Button variant="ghost" size="icon" className="ml-auto size-7 text-muted-foreground" aria-label="Remove" onClick={() => removeFromCart(item.id, variant)}><Trash2 /></Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="space-y-3 border-t p-4">
              <div className="flex justify-between font-medium"><span>Subtotal</span><span>৳{subtotal.toFixed(2)}</span></div>
              <p className="text-xs text-muted-foreground">Delivery charge is calculated at checkout.</p>
              <Separator />
              <SheetClose asChild><Button asChild size="lg" className="w-full rounded-full"><Link href="/checkout">Checkout</Link></Button></SheetClose>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
