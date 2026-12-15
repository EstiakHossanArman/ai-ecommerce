"use client";
import Link from "next/link";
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
    <main className="container auth-page">
      <form className="auth-form" onSubmit={submit}>
        <p className="eyebrow">ACCOUNT</p>
        <h1>Choose a new password</h1>
        {state && <p role="status" className={state.ok ? "form-ok" : "form-error"}>{state.message}</p>}
        {state?.ok ? (
          <Link className="button" href="/login">Sign in</Link>
        ) : (
          <>
            <label>New password<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
            <label>Confirm password<input name="confirm" type="password" minLength={8} required autoComplete="new-password" /></label>
            <button className="button" disabled={busy}>{busy ? "Saving..." : "Update password"}</button>
          </>
        )}
      </form>
    </main>
  );
}
