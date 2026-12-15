import { CartItem, Product } from "../types";

const CART_KEY = "nextmerce-cart";
export function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]") as CartItem[];
  } catch {
    return [];
  }
}
export function writeCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}
export function clearCart() {
  localStorage.removeItem(CART_KEY);
  window.dispatchEvent(new Event("cart-updated"));
}
const same = (item: CartItem, id: number, variant = "") => item.id === id && (item.variant ?? "") === variant;
export function addToCart(product: Product, quantity = 1, variant = "") {
  const cart = readCart();
  const found = cart.find((item) => same(item, product.id, variant));
  const maximum = product.stock ?? Number.POSITIVE_INFINITY;
  if (found) {
    found.stock = product.stock ?? found.stock;
    found.quantity = Math.min(maximum, found.quantity + quantity);
  } else {
    cart.push({ ...product, variant, quantity: Math.min(maximum, quantity) });
  }
  writeCart(cart);
}
export function updateCartQuantity(id: number, quantity: number, variant = "") {
  writeCart(
    readCart()
      .map((item) => (same(item, id, variant) ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0),
  );
}
export function removeFromCart(id: number, variant = "") {
  writeCart(readCart().filter((item) => !same(item, id, variant)));
}

const DIRECT_KEY = "nextmerce-direct-order";
export function setDirectOrder(product: Product, quantity = 1, variant = "") {
  const maximum = product.stock ?? Number.POSITIVE_INFINITY;
  const item: CartItem = { ...product, variant, quantity: Math.max(1, Math.min(maximum, quantity)) };
  sessionStorage.setItem(DIRECT_KEY, JSON.stringify(item));
}
export function readDirectOrder(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const item = JSON.parse(sessionStorage.getItem(DIRECT_KEY) || "null") as CartItem | null;
    return item ? [item] : [];
  } catch {
    return [];
  }
}
export function clearDirectOrder() {
  sessionStorage.removeItem(DIRECT_KEY);
}
