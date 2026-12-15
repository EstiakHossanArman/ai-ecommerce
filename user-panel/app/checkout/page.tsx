"use client";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { CartItem } from "../types";
import { ApiContractError, createOrder } from "../services/order-service";
import { clearCart, clearDirectOrder, readCart, readDirectOrder } from "../lib/cart";
export default function Checkout() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sent, setSent] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bkash" | "nagad" | "sandbox">("cod");
  const [settings, setSettings] = useState({ outside: 130, bkash: "", nagad: "" });
  const [city, setCity] = useState("");
  const [profile, setProfile] = useState<Record<string, string> | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [deliveryCharge, setDeliveryCharge] = useState(80);
  const [direct, setDirect] = useState(false);
  useEffect(() => {
    const isDirect = new URLSearchParams(window.location.search).has("direct");
    setDirect(isDirect);
    setCart(isDirect ? readDirectOrder() : readCart());
  }, []);
  useEffect(() => {
    fetch("/api/store-settings")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok)
          throw new Error(
            result.message || "Could not load delivery settings.",
          );
        setDeliveryCharge(Number(result.data.delivery_charge));
        setSettings({ outside: Number(result.data.delivery_charge_outside), bkash: result.data.bkash_number, nagad: result.data.nagad_number });
      })
      .catch((requestError) => setError(requestError.message));
  }, []);
  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (response) => {
        if (!response.ok) return;
        const result = await response.json();
        setProfile(result.data);
        if (result.data.city) setCity(result.data.city);
      })
      .catch(() => undefined);
  }, []);
  const insideDhaka = /dhaka|ঢাকা/i.test(city);
  const charge = city.trim() ? (insideDhaka ? deliveryCharge : settings.outside) : deliveryCharge;
  const subtotal = cart.reduce((n, x) => n + x.price * x.quantity, 0);
  const total = Math.max(0, subtotal - discount) + charge;
  async function applyCoupon() {
    setError("");
    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Coupon is invalid.");
      setCouponCode(result.data.code);
      setDiscount(Number(result.data.discountAmount));
    } catch (requestError) {
      setDiscount(0);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not apply coupon.",
      );
    }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const order = await createOrder({
        customer: {
          name: String(data.name),
          email: String(data.email),
          phone: String(data.phone),
          address: String(data.address),
          city: String(data.city),
          postcode: String(data.postcode),
        },
        items: cart,
        paymentMethod,
        paymentRef: String(data.paymentRef ?? ""),
        note: String(data.note ?? ""),
        saveProfile: data.saveProfile === "on",
        couponCode: couponCode || undefined,
      });
      setOrderId(order.id);
      setConfirmedTotal(Number(order.total ?? 0));
      setSent(true);
      if (direct) clearDirectOrder();
      else clearCart();
    } catch (submitError) {
      setError(
        submitError instanceof ApiContractError
          ? submitError.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  if (sent)
    return (
      <main className="mx-auto flex min-h-[60vh] w-[min(520px,calc(100%-32px))] items-center py-12">
        <Card className="w-full text-center shadow-lg">
          <CardContent className="space-y-4 py-4">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100 text-green-700"><CheckCircle2 className="size-8" /></div>
            <h1 className="font-serif text-3xl">Order received.</h1>
            <p className="text-muted-foreground">Thanks for shopping with NextMerce. We&apos;ll email you when it&apos;s on the way.</p>
            <div className="space-y-1 rounded-lg bg-secondary p-4 text-sm">
              <p>Order reference: <strong>{orderId}</strong></p>
              <p>Order total: <strong>৳{confirmedTotal.toFixed(2)}</strong></p>
            </div>
            <Button asChild className="rounded-full"><a href="/shop">Continue shopping</a></Button>
          </CardContent>
        </Card>
      </main>
    );
  const pays = [
    ["cod", "Cash on delivery", "Pay when you receive the order"],
    ["bkash", "bKash", "Send money, then enter the transaction ID"],
    ["nagad", "Nagad", "Send money, then enter the transaction ID"],
    ["sandbox", "Test payment", "Sandbox only — no real money"],
  ] as const;
  return (
    <main className="mx-auto w-[min(1200px,calc(100%-32px))] py-10">
      <p className="text-xs font-semibold tracking-[0.2em] text-[#c86542]">SECURE CHECKOUT</p>
      <h1 className="mt-1 mb-8 font-serif text-4xl">Complete your order</h1>
      <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]">
        <form onSubmit={submit}>
          <Card>
            <CardHeader><CardTitle>Shipping details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}
              <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" name="name" required autoComplete="name" defaultValue={profile?.name ?? ""} key={`n${profile?.name}`} placeholder="Your full name" /></div>
              <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" type="email" name="email" required autoComplete="email" defaultValue={profile?.email ?? ""} key={`e${profile?.email}`} placeholder="you@example.com" /></div>
              <div className="space-y-2"><Label htmlFor="phone">Mobile number</Label><Input id="phone" type="tel" name="phone" required inputMode="tel" autoComplete="tel" pattern="(\+?88)?01[3-9][0-9]{8}" title="Enter a Bangladeshi mobile number, e.g. 01712345678" defaultValue={profile?.phone ?? ""} key={`p${profile?.phone}`} placeholder="01XXXXXXXXX" /></div>
              <div className="space-y-2"><Label htmlFor="address">Shipping address</Label><Input id="address" name="address" required autoComplete="street-address" defaultValue={profile?.address ?? ""} key={`a${profile?.address}`} placeholder="House, road, area" /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" name="city" required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Dhaka" list="cities" />
                  <datalist id="cities">{["Dhaka","Chattogram","Sylhet","Rajshahi","Khulna","Barishal","Rangpur","Mymensingh","Gazipur","Narayanganj","Cumilla"].map((c) => <option key={c} value={c} />)}</datalist>
                </div>
                <div className="space-y-2"><Label htmlFor="postcode">Postcode</Label><Input id="postcode" name="postcode" required inputMode="numeric" defaultValue={profile?.postcode ?? ""} key={`z${profile?.postcode}`} placeholder="1207" /></div>
              </div>
            </CardContent>
            <Separator className="my-6" />
            <CardHeader className="pt-0"><CardTitle>Payment method</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as typeof paymentMethod)} className="gap-3">
                {pays.map(([value, title, hint]) => (
                  <Label key={value} htmlFor={`pay-${value}`} className={cn("flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-accent", paymentMethod === value && "border-foreground bg-accent")}>
                    <RadioGroupItem id={`pay-${value}`} value={value} className="mt-0.5" />
                    <span className="grid gap-0.5"><b>{title}</b><small className="font-normal text-muted-foreground">{hint}</small></span>
                  </Label>
                ))}
              </RadioGroup>
              {(paymentMethod === "bkash" || paymentMethod === "nagad") && (
                <div className="space-y-3 rounded-lg bg-secondary p-4 text-sm">
                  <p>
                    Send <b>৳{total.toFixed(2)}</b> to the {paymentMethod === "bkash" ? "bKash" : "Nagad"} number{" "}
                    <b>{(paymentMethod === "bkash" ? settings.bkash : settings.nagad) || "(not set yet — contact the store)"}</b> using “Send Money”, then paste the transaction ID below. We confirm your payment before shipping.
                  </p>
                  <div className="space-y-2"><Label htmlFor="paymentRef">Transaction ID</Label><Input id="paymentRef" name="paymentRef" required minLength={6} maxLength={40} placeholder="e.g. 9BK3A7XQ2L" className="bg-background" /></div>
                </div>
              )}
              <div className="space-y-2"><Label htmlFor="note">Order note (optional)</Label><Input id="note" name="note" maxLength={500} placeholder="Delivery instructions, preferred time…" /></div>
              {profile && (
                <Label className="flex items-center gap-2 font-normal"><Checkbox name="saveProfile" defaultChecked /> Save these details for next time</Label>
              )}
              <Button size="lg" className="w-full rounded-full" disabled={!cart.length || submitting}>
                {submitting ? "Placing order..." : cart.length ? "Place order" : "Nothing to order"}
              </Button>
            </CardContent>
          </Card>
        </form>
        <aside className="lg:sticky lg:top-24">
          <Card>
            <CardHeader><CardTitle>Order summary</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {cart.map((x) => (
                <div className="flex justify-between gap-4" key={x.id}>
                  <span>{x.name}{x.variant ? ` (${x.variant})` : ""} × {x.quantity}</span>
                  <b>৳{(x.price * x.quantity).toFixed(2)}</b>
                </div>
              ))}
              <Separator />
              <div className="flex gap-2">
                <Input aria-label="Coupon code" placeholder="Coupon code" value={couponCode} onChange={(event) => { setCouponCode(event.target.value.toUpperCase()); setDiscount(0); }} />
                <Button type="button" variant="outline" onClick={applyCoupon}>Apply</Button>
              </div>
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><b>৳{subtotal.toFixed(2)}</b></div>
              {discount > 0 && <div className="flex justify-between text-green-700"><span>Discount</span><b>−৳{discount.toFixed(2)}</b></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery {city.trim() ? (insideDhaka ? "(Dhaka)" : "(outside Dhaka)") : ""}</span><b>৳{charge.toFixed(2)}</b></div>
              <Separator />
              <div className="flex justify-between text-lg"><span>Total</span><b>৳{total.toFixed(2)}</b></div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  );
}
