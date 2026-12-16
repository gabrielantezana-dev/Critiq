"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/app/components/Navbar";
import Image from "next/image";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Unable to sign in.");
        return;
      }

      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/profile";
      router.push(safeNext);

    } catch {
      setMessage("Unable to reach Critiq. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* ✅ NAVBAR AT TOP */}
      <Navbar />

      {/* ✅ PAGE CONTENT */}
      <div className="flex min-h-screen items-center justify-center bg-red-200 font-sans">
        <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-center px-5 py-12 sm:px-10">

          <div className="flex w-full flex-col items-center py-10 px-10">
            <Image
              className="rounded-lg p-2"
              src="/Critiq.svg"
              alt="critiq logo"
              width={100}
              height={30}
            />
          </div>

          <div className="flex w-full flex-col items-center gap-6 text-center">
            <h1 className="text-4xl font-semibold text-black sm:text-5xl">
              Log In
            </h1>

            <form
              onSubmit={handleSubmit}
              className="flex w-full max-w-md flex-col gap-4 text-left"
            >
              <label className="text-sm font-medium text-zinc-800">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  className="mt-1.5 h-12 w-full rounded-xl border border-zinc-300 px-4"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <label className="text-sm font-medium text-zinc-800">
                Password
                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Your password"
                  required
                  className="mt-1.5 h-12 w-full rounded-xl border border-zinc-300 px-4"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-full bg-red-500 font-semibold text-white hover:bg-red-600 disabled:opacity-60"
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>

              {message && (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">
                  {message} {message.toLowerCase().includes("confirm") && <Link href="/verify" className="font-semibold underline">Resend confirmation</Link>}
                </p>
              )}
            </form>
          </div>

          <div className="m-8 flex gap-4 justify-center">
            <Link
              href="/signup"
              className="flex h-12 items-center justify-center rounded-full bg-black text-white px-5 hover:bg-gray-800"
            >
              Sign Up
            </Link>

            <Link
              href="/password"
              className="flex h-12 items-center justify-center rounded-full border px-5 hover:bg-gray-100"
            >
              Forgot Password?
            </Link>
          </div>

        </main>
      </div>
    </>
  );
}