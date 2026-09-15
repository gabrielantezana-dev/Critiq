'use client';

import Link from 'next/link';
import { useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("If an account exists for that email, reset instructions will be sent.");
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-red-200 font-sans">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-center py-32 px-16 bg-white">
        <div className="flex w-full max-w-3xl flex-col items-center py-10 px-10 bg-white sm:items-center">
          <img
            className="rounded-lg p-2"
            src="/Critiq.svg"
            alt="critiq.js logo"
            width={100}
            height={30}
          />
        </div>
        <div className="flex flex-col items-center gap-6 text-center">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black">
            Forgot Password?
          </h1>
          <h2 className="max-w-xs text-lg font-normal leading-7 tracking-tight text-black">
            Enter your email address below and we will send you a link to reset your password.
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-md">
            <input
              type="email"
              placeholder="Email"
              className="h-12 px-4 rounded-full border border-zinc-300 bg-white text-black"
              required
            />
            <button
              type="submit"
              className="h-12 w-full rounded-full bg-red-500 px-5 text-white transition-colors hover:bg-red-600"
            >
              Send Reset Link
            </button>
            {message && <p className="text-sm text-gray-600">{message}</p>}
          </form>
        </div>
        <div className="m-8 flex flex-col gap-4 text-base font-medium sm:flex-row justify-center">
          <Link
            className="flex h-12 w-full items-center justify-center rounded-full bg-foreground px-5 text-background transition-colors hover:bg-[#383838] md:w-[158px]"
            href="/signup"
          >
            Sign Up
          </Link>
          <Link
            className="flex h-12 w-full items-center justify-center whitespace-nonwrap rounded-full border border-solid border-black/[.08] px-8 transition-colors hover:border-transparent hover:bg-black/[.04] md:w-auto"
            href="/login"
          >
            Back to Log In
          </Link>
        </div>
      </main>
    </div>
  );
}