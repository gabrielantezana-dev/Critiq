"use client";

import Link from "next/link";
import { useState } from "react";
import Navbar from "@/app/components/Navbar";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function savePassword(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (password !== confirmation) {
      setError("The passwords don’t match.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update your password.");
      setMessage("Your password has been updated. Sign in with your new password.");
      setPassword("");
      setConfirmation("");
    } catch (requestError) {
      setError(requestError.message || "Unable to update your password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="flex min-h-[78vh] items-center justify-center px-5 py-12">
        <section className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-7 shadow-lg sm:p-9">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Account recovery</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Choose a new password</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">Use at least 8 characters. You’ll need to sign in again after saving.</p>
          <form onSubmit={savePassword} className="mt-7 space-y-4">
            <label className="block text-sm font-medium text-zinc-800">
              New password
              <input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3" />
            </label>
            <label className="block text-sm font-medium text-zinc-800">
              Confirm new password
              <input type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3" />
            </label>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message} <Link href="/login" className="font-semibold underline">Sign in</Link></p>}
            <button type="submit" disabled={saving} className="h-12 w-full rounded-full bg-red-500 px-5 font-semibold text-white hover:bg-red-600 disabled:opacity-60">{saving ? "Saving…" : "Update password"}</button>
          </form>
        </section>
      </main>
    </>
  );
}
