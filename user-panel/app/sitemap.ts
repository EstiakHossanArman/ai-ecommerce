import type { MetadataRoute } from "next";
import { getProducts } from "./services/product-service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? "http://localhost:3000";
  const products = await getProducts().catch(() => []);
  return [
    { url: base },
    { url: `${base}/shop` },
    ...products.map((p) => ({ url: `${base}/products/${p.slug}` })),
  ];
}
