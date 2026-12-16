"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function AuthCallbackPage() {
  const [message, setMessage] = useState("Confirming your email…");
  const [confirmed, setConfirmed] = useState(false);
  const [continuePath, setContinuePath] = useState("/signup/confirmed");

  useEffect(() => {
    let active = true;

    async function confirmEmail() {
      const params = new URLSearchParams(window.location.hash.slice(1));
      const queryParams = new URLSearchParams(window.location.search);
      const errorDescription = params.get("error_description") || queryParams.get("error_description");
      const accessToken = params.get("access_token") || queryParams.get("access_token");
      const refreshToken = params.get("refresh_token") || queryParams.get("refresh_token");

      if (errorDescription) {
        if (active) setMessage(errorDescription);
        return;
      }

      if (!accessToken || !refreshToken) {
        if (active) setMessage("This confirmation link is incomplete or has expired. Request a fresh link and try again.");
        return;
      }

      try {
        const response = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken, refreshToken }),
        });
        const data = await response.json();

        if (!response.ok) throw new Error(data.error || "We couldn't confirm your account.");
        if (active) {
          setContinuePath("/signup/confirmed");
          setConfirmed(true);
          setMessage("Your email is confirmed. Your account is ready to use Critiq.");
        }
      } catch (error) {
        if (active) setMessage(error.message || "We couldn't confirm your account.");
      }
    }

    confirmEmail();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-5 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-7 text-center shadow-xl sm:p-10">
        <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-2xl ${confirmed ? "bg-green-100 text-green-700" : "bg-red-50 text-red-600"}`} aria-hidden="true">
          {confirmed ? "✓" : "✉"}
        </div>
        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Email confirmation</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">
          {confirmed ? "Email confirmed" : "Finishing your signup"}
        </h1>
        <p role={confirmed ? "status" : "alert"} className="mt-4 leading-7 text-zinc-600">{message}</p>
        {confirmed ? (
          <Link href={continuePath} className="mt-7 inline-flex h-12 items-center justify-center rounded-full bg-red-500 px-6 font-semibold text-white hover:bg-red-600">
            Continue to Critiq
          </Link>
        ) : (
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/verify" className="inline-flex h-12 items-center justify-center rounded-full bg-red-500 px-6 font-semibold text-white hover:bg-red-600">Request a new link</Link>
            <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-300 px-6 font-semibold text-zinc-800 hover:bg-zinc-50">Sign in</Link>
          </div>
        )}
      </section>
    </main>
  );
}
