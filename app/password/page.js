"use client";

import Link from "next/link";
import { useState } from "react";
import Navbar from "@/app/components/Navbar";

export default function PasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendResetLink(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send a reset email.");
      setMessage(data.message || "If an account exists for this email, a reset link has been sent.");
    } catch (requestError) {
      setError(requestError.message || "Unable to send a reset email.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="flex min-h-[78vh] items-center justify-center px-5 py-12">
        <section className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-7 shadow-lg sm:p-9">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Account recovery</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Reset your password</h1>
          <p className="mt-3 leading-7 text-zinc-600">Enter your account email. If an account exists, we’ll send a secure reset link.</p>
          <form onSubmit={sendResetLink} className="mt-7 space-y-4">
            <label htmlFor="reset-email" className="block text-sm font-medium text-zinc-800">Email address</label>
            <input id="reset-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-zinc-300 px-4 py-3" />
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p>}
            <button type="submit" disabled={loading} className="h-12 w-full rounded-full bg-red-500 px-5 font-semibold text-white hover:bg-red-600 disabled:opacity-60">{loading ? "Sending…" : "Send reset link"}</button>
          </form>
          <p className="mt-6 text-center text-sm text-zinc-600">Remembered it? <Link href="/login" className="font-semibold text-red-600 hover:underline">Sign in</Link></p>
        </section>
      </main>
    </>
  );
}
