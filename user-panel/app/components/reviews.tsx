"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Review = { id: number; author: string; rating: number; comment: string; created_at: string };

export default function Reviews({ productId }: { productId: number }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const response = await fetch(`/api/reviews?productId=${productId}`, { cache: "no-store" });
    setReviews(((await response.json()).data as Review[]) ?? []);
  }, [productId]);
  useEffect(() => {
    load();
  }, [load]);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setNeedsLogin(false);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating, comment }),
    });
    const result = await response.json();
    setBusy(false);
    if (response.status === 401) setNeedsLogin(true);
    if (!response.ok) return setMessage(result.message || "Could not post review.");
    setComment("");
    setMessage("Thanks! Your review is live.");
    load();
  }
  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Customer reviews</h2>
      <div className="reviews-grid">
        <div className="review-list">
          {reviews.length === 0 && <p className="muted-text">No reviews yet — be the first to share your thoughts.</p>}
          {reviews.map((review) => (
            <article key={review.id} className="review">
              <div className="review-stars" aria-label={`${review.rating} out of 5`}>
                {"★".repeat(review.rating)}
                <span>{"★".repeat(5 - review.rating)}</span>
              </div>
              <p>{review.comment}</p>
              <small>
                {review.author} · {new Date(review.created_at).toLocaleDateString()}
              </small>
            </article>
          ))}
        </div>
        <form className="review-form" onSubmit={submit}>
          <h3>Write a review</h3>
          <div className="star-picker" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} star${value > 1 ? "s" : ""}`}
                className={value <= rating ? "on" : ""}
                onClick={() => setRating(value)}
              >
                ★
              </button>
            ))}
          </div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} maxLength={1000} placeholder="What did you like or dislike?" required />
          {message && <p role="status" className={needsLogin ? "form-error" : "form-ok"}>{message}</p>}
          {needsLogin && <Link href="/login" className="text-link">Sign in ↗</Link>}
          <button className="button" disabled={busy}>{busy ? "Posting..." : "Post review"}</button>
        </form>
      </div>
    </section>
  );
}
