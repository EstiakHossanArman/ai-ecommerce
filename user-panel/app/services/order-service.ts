import { CheckoutPayload, Order } from "../types";

export class ApiContractError extends Error {
  constructor(message = "Order service is not configured yet.") {
    super(message);
    this.name = "ApiContractError";
  }
}

export async function createOrder(payload: CheckoutPayload): Promise<Order> {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new ApiContractError(
      result.message || "We could not place your order. Please try again.",
    );
  }
  return result.data as Order;
}
