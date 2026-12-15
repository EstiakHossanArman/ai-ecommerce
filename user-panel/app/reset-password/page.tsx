"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCard, Notice } from "../components/auth-card";
import { useState } from "react";

export default function ResetPassword() {
  const [state, setState] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm")) return setState({ ok: false, message: "Passwords do not match." });
    setBusy(true);
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    const response = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password: form.get("password") }) });
    const result = await response.json();
    setState({ ok: response.ok, message: response.ok ? "Password updated. You can sign in now." : result.message });
    setBusy(false);
  }
  return (
    <AuthCard eyebrow="ACCOUNT" title="Choose a new password">
      <form className="space-y-4" onSubmit={submit}>
        {state && <Notice ok={state.ok}>{state.message}</Notice>}
        {state?.ok ? (
          <Button asChild className="w-full"><Link href="/login">Sign in</Link></Button>
        ) : (
          <>
            <div className="space-y-2"><Label htmlFor="password">New password</Label><Input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" /></div>
            <div className="space-y-2"><Label htmlFor="confirm">Confirm password</Label><Input id="confirm" name="confirm" type="password" minLength={8} required autoComplete="new-password" /></div>
            <Button className="w-full" disabled={busy}>{busy ? "Saving..." : "Update password"}</Button>
          </>
        )}
      </form>
    </AuthCard>
  );
}
