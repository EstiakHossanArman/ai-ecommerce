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
export function addToCart(product: Product, quantity = 1) {
  const cart = readCart();
  const found = cart.find((item) => item.id === product.id);
  const maximum = product.stock ?? Number.POSITIVE_INFINITY;
  if (found) {
    found.stock = product.stock ?? found.stock;
    found.quantity = Math.min(maximum, found.quantity + quantity);
  } else {
    cart.push({ ...product, quantity: Math.min(maximum, quantity) });
  }
  writeCart(cart);
}
export function updateCartQuantity(id: number, quantity: number) {
  writeCart(
    readCart()
      .map((item) => (item.id === id ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0),
  );
}
