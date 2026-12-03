export function validateProduct(values) {
  const errors = {};
  if (!values.name?.trim()) errors.name = "Product name is required";
  if (!values.category?.trim()) errors.category = "Category is required";
  const price = Number(values.price);
  const comparePrice =
    values.comparePrice === "" || values.comparePrice == null
      ? null
      : Number(values.comparePrice);
  if (values.price === "" || !Number.isFinite(price) || price < 0)
    errors.price = "Price must be a non-negative number";
  if (
    comparePrice !== null &&
    (!Number.isFinite(comparePrice) || comparePrice < price)
  )
    errors.comparePrice =
      "Compare-at price must be greater than or equal to price";
  if (
    values.stock === "" ||
    !Number.isInteger(Number(values.stock)) ||
    Number(values.stock) < 0
  )
    errors.stock = "Stock must be a non-negative whole number";
  return errors;
}
