"use client";
import Link from "next/link";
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
    <main className="container auth-page">
      <form className="auth-form" onSubmit={submit}>
        <p className="eyebrow">ACCOUNT</p>
        <h1>Forgot password?</h1>
        <p className="muted-text">Enter your email and we&apos;ll send you a reset link.</p>
        {message && <p role="status" className="form-ok">{message}</p>}
        <label>Email address<input name="email" type="email" required autoComplete="email" /></label>
        <button className="button" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</button>
        <p className="auth-foot"><Link href="/login">Back to sign in</Link></p>
      </form>
    </main>
  );
}
