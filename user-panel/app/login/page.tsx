"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCard, Notice } from "../components/auth-card";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Sign in failed.");
      router.push("/account");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not sign in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <AuthCard eyebrow="WELCOME BACK" title="Sign in" description="Access your orders, wishlist and details." footer={<>New here? <Link className="font-medium text-foreground underline underline-offset-4" href="/register">Create an account</Link></>}>
      <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
        <div className="space-y-2">
          <div className="flex items-center justify-between"><Label htmlFor="password">Password</Label><Link href="/forgot-password" className="text-xs text-muted-foreground hover:text-foreground">Forgot password?</Link></div>
          <Input id="password" name="password" type="password" required minLength={8} autoComplete="current-password" />
        </div>
        {error && <Notice>{error}</Notice>}
        <Button className="w-full" type="submit" disabled={submitting}>{submitting ? "Signing in..." : "Sign in"}</Button>
      </form>
    </AuthCard>
  );
}
