"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type Review = { id: number; author: string; rating: number; comment: string; created_at: string };

function Stars({ value }: { value: number }) {
  return (
    <div className="flex" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn("size-4", n <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />)}
    </div>
  );
}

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
  useEffect(() => { load(); }, [load]);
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
    <section className="mt-16" aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="font-serif text-3xl">Customer reviews</h2>
      <div className="mt-6 grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          {reviews.length === 0 && <p className="text-muted-foreground">No reviews yet — be the first to share your thoughts.</p>}
          {reviews.map((review) => (
            <Card key={review.id} className="shadow-none">
              <CardContent className="flex gap-4">
                <Avatar><AvatarFallback>{review.author.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar>
                <div className="space-y-1">
                  <Stars value={review.rating} />
                  <p className="text-sm">{review.comment}</p>
                  <small className="text-muted-foreground">{review.author} · {new Date(review.created_at).toLocaleDateString()}</small>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="h-fit">
          <CardHeader><CardTitle>Write a review</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={submit}>
              <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} star${value > 1 ? "s" : ""}`} onClick={() => setRating(value)}>
                    <Star className={cn("size-7 transition-colors", value <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />
                  </button>
                ))}
              </div>
              <Textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} maxLength={1000} placeholder="What did you like or dislike?" required />
              {message && <p role="status" className={cn("text-sm", needsLogin ? "text-destructive" : "text-green-700")}>{message}</p>}
              {needsLogin && <Link href="/login" className="text-sm font-medium underline underline-offset-4">Sign in</Link>}
              <Button className="w-full" disabled={busy}>{busy ? "Posting..." : "Post review"}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
