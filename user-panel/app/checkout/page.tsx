"use client";
import { useEffect, useState } from "react";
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
      <main className="container success">
        <div>✓</div>
        <h1>Order received.</h1>
        <p>
          Thanks for shopping with NextMerce. We&apos;ll email you when
          it&apos;s on the way.
        </p>
        <p>
          Order reference: <strong>{orderId}</strong>
        </p>
        <p>
          Order total: <strong>৳{confirmedTotal.toFixed(2)}</strong>
        </p>
        <a className="button" href="/shop">
          Continue shopping
        </a>
      </main>
    );
  return (
    <main className="container checkout">
      <div>
        <p className="eyebrow">SECURE CHECKOUT</p>
        <h1>Complete your order</h1>
        <form onSubmit={submit}>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <label>
            Full name
            <input name="name" required autoComplete="name" defaultValue={profile?.name ?? ""} key={`n${profile?.name}`} placeholder="Your full name" />
          </label>
          <label>
            Email address
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              defaultValue={profile?.email ?? ""}
              key={`e${profile?.email}`}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Mobile number
            <input
              type="tel"
              name="phone"
              required
              inputMode="tel"
              autoComplete="tel"
              pattern="(\+?88)?01[3-9][0-9]{8}"
              title="Enter a Bangladeshi mobile number, e.g. 01712345678"
              defaultValue={profile?.phone ?? ""}
              key={`p${profile?.phone}`}
              placeholder="01XXXXXXXXX"
            />
          </label>
          <label>
            Shipping address
            <input name="address" required autoComplete="street-address" defaultValue={profile?.address ?? ""} key={`a${profile?.address}`} placeholder="House, road, area" />
          </label>
          <div className="form-row">
            <label>
              City
              <input name="city" required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Dhaka" list="cities" />
              <datalist id="cities">{["Dhaka","Chattogram","Sylhet","Rajshahi","Khulna","Barishal","Rangpur","Mymensingh","Gazipur","Narayanganj","Cumilla"].map((c) => <option key={c} value={c} />)}</datalist>
            </label>
            <label>
              Postcode
              <input name="postcode" required inputMode="numeric" defaultValue={profile?.postcode ?? ""} key={`z${profile?.postcode}`} placeholder="1207" />
            </label>
          </div>
          <fieldset className="pay-methods">
            <legend>Payment method</legend>
            {([
              ["cod", "Cash on delivery", "Pay when you receive the order"],
              ["bkash", "bKash", "Send money, then enter the transaction ID"],
              ["nagad", "Nagad", "Send money, then enter the transaction ID"],
              ["sandbox", "Test payment", "Sandbox only — no real money"],
            ] as const).map(([value, title, hint]) => (
              <label key={value} className={paymentMethod === value ? "pay-option active" : "pay-option"}>
                <input type="radio" name="pay" value={value} checked={paymentMethod === value} onChange={() => setPaymentMethod(value)} />
                <span><b>{title}</b><small>{hint}</small></span>
              </label>
            ))}
          </fieldset>
          {(paymentMethod === "bkash" || paymentMethod === "nagad") && (
            <div className="pay-instructions">
              <p>
                Send <b>৳{total.toFixed(2)}</b> to the {paymentMethod === "bkash" ? "bKash" : "Nagad"} number{" "}
                <b>{(paymentMethod === "bkash" ? settings.bkash : settings.nagad) || "(not set yet — contact the store)"}</b> using “Send Money”, then paste the transaction ID below. We confirm your payment before shipping.
              </p>
              <label>
                Transaction ID
                <input name="paymentRef" required minLength={6} maxLength={40} placeholder="e.g. 9BK3A7XQ2L" />
              </label>
            </div>
          )}
          <label>
            Order note (optional)
            <input name="note" maxLength={500} placeholder="Delivery instructions, preferred time…" />
          </label>
          {profile && (
            <label className="check-row">
              <input type="checkbox" name="saveProfile" defaultChecked /> Save these details for next time
            </label>
          )}
          <div className="coupon-entry">
            <label>
              Coupon code
              <input
                value={couponCode}
                onChange={(event) => {
                  setCouponCode(event.target.value.toUpperCase());
                  setDiscount(0);
                }}
              />
            </label>
            <button
              type="button"
              className="button outline-button"
              onClick={applyCoupon}
            >
              Apply
            </button>
          </div>
          <button className="button" disabled={!cart.length || submitting}>
            {submitting
              ? "Placing order..."
              : cart.length
                ? "Place order"
                : "Nothing to order"}
          </button>
        </form>
      </div>
      <aside className="order-summary">
        <h2>Order summary</h2>
        {cart.map((x) => (
          <div className="summary-item" key={x.id}>
            <span>
              {x.name}{x.variant ? ` (${x.variant})` : ""} × {x.quantity}
            </span>
            <b>৳{(x.price * x.quantity).toFixed(2)}</b>
          </div>
        ))}
        <div className="summary-item">
          <span>Subtotal</span>
          <b>৳{subtotal.toFixed(2)}</b>
        </div>
        {discount > 0 && (
          <div className="summary-item">
            <span>Discount</span>
            <b>−৳{discount.toFixed(2)}</b>
          </div>
        )}
        <div className="summary-item">
          <span>Delivery {city.trim() ? (insideDhaka ? "(Dhaka)" : "(outside Dhaka)") : ""}</span>
          <b>৳{charge.toFixed(2)}</b>
        </div>
        <div className="summary-total">
          <span>Total</span>
          <b>৳{total.toFixed(2)}</b>
        </div>
      </aside>
    </main>
  );
}
