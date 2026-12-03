export async function getProducts() {
  const response = await fetch("/api/products", { cache: "no-store" });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.message || "Products could not be loaded.");
  return result;
}

export async function saveProduct(payload) {
  const response = await fetch("/api/products", {
    method: payload.id ? "PATCH" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.message || "Product could not be saved.");
  return result.data;
}

export async function deleteProduct(id) {
  const response = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.message || "Product could not be deleted.");
  }
}
