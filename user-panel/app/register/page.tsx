"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCard, Notice } from "../components/auth-card";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Sign up failed.");
      router.push("/account");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create your account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <AuthCard eyebrow="JOIN NEXTMERCE" title="Create account" description="It only takes a minute." footer={<>Already have an account? <Link className="font-medium text-foreground underline underline-offset-4" href="/login">Sign in</Link></>}>
      <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" name="name" required autoComplete="name" /></div>
        <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
        <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" /></div>
        {error && <Notice>{error}</Notice>}
        <Button className="w-full" type="submit" disabled={submitting}>{submitting ? "Creating account..." : "Create account"}</Button>
      </form>
    </AuthCard>
  );
}
