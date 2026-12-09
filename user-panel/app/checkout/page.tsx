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
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "sandbox">("cod");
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
      })
      .catch((requestError) => setError(requestError.message));
  }, []);
  const subtotal = cart.reduce((n, x) => n + x.price * x.quantity, 0);
  const total = Math.max(0, subtotal - discount) + deliveryCharge;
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
          address: String(data.address),
          city: String(data.city),
          postcode: String(data.postcode),
        },
        items: cart,
        paymentMethod,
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
            <input name="name" required placeholder="Alex Morgan" />
          </label>
          <label>
            Email address
            <input
              type="email"
              name="email"
              required
              placeholder="alex@example.com"
            />
          </label>
          <label>
            Shipping address
            <input name="address" required placeholder="123 Main Street" />
          </label>
          <div className="form-row">
            <label>
              City
              <input name="city" required placeholder="Dhaka" />
            </label>
            <label>
              Postcode
              <input name="postcode" required placeholder="1207" />
            </label>
          </div>
          <label>
            Payment method
            <select
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(event.target.value as "cod" | "sandbox")
              }
            >
              <option value="cod">Cash on delivery</option>
              <option value="sandbox">Sandbox payment (test only)</option>
            </select>
          </label>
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
              {x.name} × {x.quantity}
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
          <span>Delivery</span>
          <b>৳{deliveryCharge.toFixed(2)}</b>
        </div>
        <div className="summary-total">
          <span>Total</span>
          <b>৳{total.toFixed(2)}</b>
        </div>
      </aside>
    </main>
  );
}
