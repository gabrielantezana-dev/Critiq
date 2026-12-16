"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/app/components/Navbar";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "We couldn't create your account.");
      if (data.needsEmailConfirmation) {
        router.push("/signup/check-email");
      } else {
        router.push("/signup/confirmed");
      }
    } catch (requestError) {
      setError(requestError.message || "We couldn't create your account. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="grid min-h-[82vh] lg:grid-cols-2">
        <section className="hidden flex-col justify-between bg-zinc-950 p-12 text-white lg:flex">
          <Image src="/Critiq.svg" alt="Critiq" width={112} height={42} className="h-[42px] w-28 rounded bg-white px-2 py-1" />
          <div className="max-w-xl py-12">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-300">Find your next favorite</p>
            <h1 className="mt-4 text-5xl font-semibold leading-tight tracking-tight">Good choices start with honest experiences.</h1>
            <p className="mt-5 text-lg leading-8 text-zinc-300">Join people sharing useful reviews of places worth visiting.</p>
          </div>
          <p className="text-sm text-zinc-500">A thoughtful review can make someone else’s day.</p>
        </section>

        <section className="flex items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-md">
            <Image src="/Critiq.svg" alt="" width={104} height={40} className="mb-8 h-10 w-[104px] lg:hidden" />
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Create your account</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Join Critiq</h2>
            <p className="mt-2 text-zinc-600">Sign up to publish reviews and keep track of the places you love.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <label className="block text-sm font-medium text-zinc-800">
                Display name
                <input
                  type="text"
                  autoComplete="nickname"
                  required
                  minLength={2}
                  maxLength={40}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="How should we call you?"
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3 text-zinc-950 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                />
              </label>
              <label className="block text-sm font-medium text-zinc-800">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3 text-zinc-950 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                />
              </label>
              <label className="block text-sm font-medium text-zinc-800">
                Password
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3 text-zinc-950 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                />
                <span className="mt-1 block text-xs text-zinc-500">Use at least 8 characters. Don’t reuse a password from another site.</span>
              </label>
              {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
              {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p>}
              <button type="submit" disabled={loading} className="h-12 w-full rounded-full bg-red-500 px-5 font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? "Creating account…" : "Create account"}
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-zinc-600">
              Already have an account? <Link href="/login" className="font-semibold text-red-600 hover:underline">Sign in</Link>
            </p>
            <p className="mt-6 text-center text-xs leading-5 text-zinc-500">
              By creating an account, you agree to our <Link href="/terms" className="underline underline-offset-2">Terms</Link> and <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
