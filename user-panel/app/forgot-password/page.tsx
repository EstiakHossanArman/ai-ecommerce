"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCard, Notice } from "../components/auth-card";
import { useState } from "react";

export default function ForgotPassword() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const email = String(new FormData(event.currentTarget).get("email"));
    const response = await fetch("/api/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    setMessage((await response.json()).message);
    setBusy(false);
  }
  return (
    <AuthCard eyebrow="ACCOUNT" title="Forgot password?" description="Enter your email and we'll send you a reset link." footer={<Link className="font-medium text-foreground underline underline-offset-4" href="/login">Back to sign in</Link>}>
      <form className="space-y-4" onSubmit={submit}>
        {message && <Notice ok>{message}</Notice>}
        <div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" required autoComplete="email" /></div>
        <Button className="w-full" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</Button>
      </form>
    </AuthCard>
  );
}
