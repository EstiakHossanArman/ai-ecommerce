"use client";
import { Product } from "../types";
import Link from "next/link";
import { useState } from "react";
import ProductCard from "./product-card";
import Reviews from "./reviews";
import { useRouter } from "next/navigation";
import { setDirectOrder } from "../lib/cart";
export default function ProductDetail({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const [qty, setQty] = useState(1);
  const router = useRouter();
  const gallery = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];
  const [active, setActive] = useState(0);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [optionError, setOptionError] = useState("");
  const add = () => {
    if (product.stock === 0) return;
    const missing = product.options?.find((option) => !choice[option.name]);
    if (missing) {
      setOptionError(`Please choose a ${missing.name.toLowerCase()}.`);
      return;
    }
    const variant = (product.options ?? []).map((option) => `${option.name}: ${choice[option.name]}`).join(", ");
    setDirectOrder(product, qty, variant);
    router.push("/checkout?direct=1");
  };
  return (
    <main className="container detail">
      <Link href="/shop" className="back-link">
        ← Back to shop
      </Link>
      <div className="detail-grid">
        <div className="detail-gallery">
          <div className="detail-image">
            {gallery[active] ? (
              <img key={gallery[active]} src={gallery[active]} alt={product.name} />
            ) : (
              <span>Image unavailable</span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="detail-thumbs" role="tablist" aria-label="Product images">
              {gallery.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  aria-label={`Show image ${index + 1}`}
                  className={index === active ? "active" : ""}
                  onClick={() => setActive(index)}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <div className="rating">
            ★ {product.rating} <span>{product.reviews} reviews</span>
          </div>
          <p className="detail-price">
            ৳{product.price.toFixed(2)}{" "}
            {product.comparePrice && (
              <del>৳{product.comparePrice.toFixed(2)}</del>
            )}
          </p>
          <p className="detail-description">{product.description}</p>
          {product.stock !== undefined && (
            <p className="detail-stock" role="status">
              {product.stock > 0
                ? `${product.stock} in stock`
                : "Currently out of stock"}
            </p>
          )}
          {product.options?.map((option) => (
            <div className="option-group" key={option.name} role="radiogroup" aria-label={option.name}>
              <p>
                {option.name}
                {choice[option.name] && <b>: {choice[option.name]}</b>}
              </p>
              <div className="option-values">
                {option.values.map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={choice[option.name] === value}
                    className={choice[option.name] === value ? "active" : ""}
                    onClick={() => {
                      setChoice((current) => ({ ...current, [option.name]: value }));
                      setOptionError("");
                    }}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {optionError && (
            <p className="form-error" role="alert">
              {optionError}
            </p>
          )}
          <div className="purchase">
            <div className="quantity">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty <= 1}
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={product.stock !== undefined && qty >= product.stock}
                onClick={() =>
                  setQty((current) =>
                    Math.min(
                      product.stock ?? Number.POSITIVE_INFINITY,
                      current + 1,
                    ),
                  )
                }
              >
                ＋
              </button>
            </div>
            <button
              className="button"
              onClick={add}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? "Out of stock" : "Order now →"}
            </button>
          </div>
          <div className="details-list">
            <p>✓ Delivery charge shown at checkout</p>
            <p>✓ 30-day easy returns</p>
            <p>✓ Secure checkout</p>
          </div>
        </div>
      </div>
      <Reviews productId={product.id} />
      <section className="related-products">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOU MAY ALSO LIKE</p>
            <h2>Related products</h2>
          </div>
          <Link
            href={`/shop?category=${encodeURIComponent(product.category)}`}
            className="text-link"
          >
            Shop {product.category} ↗
          </Link>
        </div>
        <div className="product-grid">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
