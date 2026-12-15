"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Newsletter() {
  const [submitting, setSubmitting] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    const form = event.currentTarget;
    const email = new FormData(form).get("email");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Signup failed.");
      toast.success("Thanks — you are on the list.");
      form.reset();
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : "Could not subscribe. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-2 sm:flex-row">
      <Input aria-label="Email address" type="email" name="email" placeholder="Your email address" required className="h-11 rounded-full px-5" />
      <Button size="lg" className="rounded-full" disabled={submitting}>{submitting ? "Subscribing..." : "Subscribe"}</Button>
    </form>
  );
}
