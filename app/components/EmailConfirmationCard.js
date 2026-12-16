"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function EmailConfirmationCard({ legacy = false }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function resendConfirmation(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSending(true);

    try {
      const response = await fetch("/api/resend-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We couldn't send another link.");
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.message || "We couldn't send another link.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="flex min-h-[78vh] items-center justify-center px-5 py-12">
      <section className="w-full max-w-xl rounded-3xl border border-zinc-200 bg-white p-7 text-center shadow-lg sm:p-10">
        <Image src="/Critiq.svg" alt="Critiq" width={104} height={40} className="mx-auto h-10 w-[104px]" />
        <div className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600" aria-hidden="true">✉</div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-red-600">One last step</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Check your inbox</h1>
        <p className="mx-auto mt-4 max-w-md leading-7 text-zinc-600">
          We sent a confirmation link to the email address you used to sign up. Open it to verify your address and finish creating your Critiq account.
        </p>
        <div className="mt-5 rounded-2xl bg-zinc-50 p-4 text-left text-sm leading-6 text-zinc-600">
          <p className="font-semibold text-zinc-900">Can’t find the message?</p>
          <ul className="mt-2 list-inside list-disc">
            <li>Check your spam or junk folder.</li>
            <li>Make sure the address below is the one you signed up with.</li>
            <li>Confirmation links can expire; you can request another one.</li>
          </ul>
        </div>

        <form onSubmit={resendConfirmation} className="mt-5 space-y-3 text-left">
          <label htmlFor="confirmation-email" className="block text-sm font-medium text-zinc-800">Resend confirmation email</label>
          <input
            id="confirmation-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-zinc-300 px-4 py-3 text-zinc-950 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
          />
          <button type="submit" disabled={sending} className="h-12 w-full rounded-full bg-red-500 px-5 font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60">
            {sending ? "Sending…" : "Send a new confirmation link"}
          </button>
          {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p>}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
          <Link href="/login" className="font-semibold text-zinc-800 underline underline-offset-4 hover:text-red-600">Back to sign in</Link>
          {legacy && <Link href="/signup" className="font-semibold text-zinc-800 underline underline-offset-4 hover:text-red-600">Create an account</Link>}
        </div>
        <p className="mt-6 text-xs text-zinc-500">After you confirm your email, Critiq will bring you to a signup confirmation screen.</p>
      </section>
    </main>
  );
}
