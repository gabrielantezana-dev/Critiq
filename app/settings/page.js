"use client";

import { useState } from "react";
import { useEffect } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar.js";

export default function Settings() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/me")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Sign in to update your settings.");
        if (active) setUsername(data.username || "");
      })
      .catch((requestError) => {
        if (active) setMessage(requestError.message || "Unable to load your settings.");
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username || undefined,
          password: password || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Unable to save changes.");
      } else {
        setMessage("Changes saved.");
        setPassword("");
      }
    } catch {
      setMessage("Unable to save changes.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="mx-auto min-h-[78vh] max-w-5xl px-5 py-10 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Account</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950">Settings</h1>
        <p className="mt-3 max-w-2xl leading-7 text-zinc-600">Manage the details attached to your Critiq account. Leave a field unchanged to keep its current value.</p>

        <form onSubmit={handleSubmit} className="mt-8 max-w-2xl space-y-6 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <label className="block text-sm font-medium text-zinc-800">
            Display name
            <input
              type="text"
              autoComplete="nickname"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              minLength={2}
              maxLength={40}
              className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3"
            />
          </label>

          <div className="border-t border-zinc-100 pt-5">
            <label className="block text-sm font-medium text-zinc-800">
              New password
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                placeholder="Leave blank to keep your password"
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-4 py-3"
              />
            </label>
            <p className="mt-2 text-xs text-zinc-500">Passwords must be at least 8 characters long.</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button disabled={loading} className="inline-flex h-12 items-center rounded-full bg-red-500 px-6 font-semibold text-white transition hover:bg-red-600 disabled:opacity-60">
              {loading ? "Saving…" : "Save changes"}
            </button>
            <Link href="/profile" className="text-sm font-semibold text-zinc-600 hover:text-zinc-950">Cancel</Link>
          </div>
          {message && <p className="rounded-xl bg-zinc-50 p-3 text-sm text-zinc-700" role="status">{message}</p>}
        </form>
      </main>
    </>
  );
}