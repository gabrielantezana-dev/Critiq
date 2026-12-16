"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    fetch("/api/me")
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (active) setUser(data);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setLogoutError("");
    setLoggingOut(true);
    try {
      const response = await fetch("/api/logout", { method: "POST" });
      if (!response.ok) throw new Error("Unable to log out");
      setUser(null);
      router.push("/login");
      router.refresh();
    } catch {
      setLogoutError("Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const linkClass = (href) =>
    `rounded-full px-3 py-2 text-sm font-medium transition ${
      pathname === href ? "bg-white/10 text-white" : "text-zinc-300 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-zinc-950 text-white shadow-sm">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Critiq home" className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <Image src="/Critiq.svg" alt="Critiq" width={104} height={40} preload className="h-10 w-[104px] rounded bg-white px-2 py-1" />
        </Link>

        <div className="flex w-full flex-wrap items-center justify-between gap-1 sm:w-auto sm:justify-end sm:gap-2">
          <Link href="/Categories" className={linkClass("/Categories")}>Explore</Link>
          {authChecked && user ? (
            <>
              <Link href="/profile" className={linkClass("/profile")}>My profile</Link>
              <Link href="/settings" className={linkClass("/settings")}>Settings</Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-60"
              >
                {loggingOut ? "Signing out…" : "Sign out"}
              </button>
            </>
          ) : authChecked ? (
            <>
              <Link href="/login" className={linkClass("/login")}>Sign in</Link>
              <Link href="/signup" className="rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-400">Create account</Link>
            </>
          ) : (
            <span className="px-3 py-2 text-sm text-zinc-500" aria-label="Checking your account">...</span>
          )}
        </div>
        {logoutError && <p role="alert" className="basis-full text-right text-xs text-red-300">{logoutError}</p>}
      </nav>
    </header>
  );
}
