"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/app/components/Navbar";

export default function SignupConfirmedPage() {
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    let active = true;

    fetch("/api/me")
      .then(async (response) => {
        const data = await response.json();
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        if (!response.ok) throw new Error(data.error || "We couldn't confirm your account status.");
        if (!data.emailConfirmed) {
          router.replace("/signup/check-email");
          return;
        }
        if (active) setVerified(true);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "We couldn't confirm your account status.");
      });

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <>
      <Navbar />
      <main className="flex min-h-[75vh] items-center justify-center px-5 py-16">
        <section className="w-full max-w-xl rounded-3xl border border-green-200 bg-white p-8 text-center shadow-lg sm:p-12">
          {verified ? (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl font-bold text-green-700" aria-hidden="true">✓</div>
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-green-700">Signup complete</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Welcome to Critiq.</h1>
              <p className="mt-4 leading-7 text-zinc-600">Your email is confirmed and your account is ready—discover a place, share a thoughtful review, and help someone else decide.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/Categories" className="inline-flex h-12 items-center rounded-full bg-red-500 px-6 font-semibold text-white hover:bg-red-600">Explore places</Link>
                <Link href="/profile" className="inline-flex h-12 items-center rounded-full border border-zinc-300 px-6 font-semibold text-zinc-800 hover:bg-zinc-50">View profile</Link>
              </div>
            </>
          ) : error ? (
            <>
              <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>
              <Link href="/login" className="mt-6 inline-flex h-12 items-center rounded-full bg-red-500 px-6 font-semibold text-white hover:bg-red-600">Sign in</Link>
            </>
          ) : (
            <p role="status" className="text-sm text-zinc-600">Checking your signup status…</p>
          )}
        </section>
      </main>
    </>
  );
}
