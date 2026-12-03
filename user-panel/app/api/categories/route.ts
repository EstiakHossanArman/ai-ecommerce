import { NextResponse } from "next/server";
import { getProducts } from "../../services/product-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getProducts();
  const categories = Array.from(
    new Set(products.map((product) => product.category)),
  ).sort();
  return NextResponse.json({ categories });
}
