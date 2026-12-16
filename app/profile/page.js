"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/app/components/Navbar";

export default function UserProfile() {

  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  
  useEffect(() => {
    let active = true;
    async function checkUser() {
      try {
        const response = await fetch("/api/me");
        const data = await response.json();
        if (!response.ok) {
          router.replace("/login");
          return;
        }
        if (!active) return;
        setUser(data);

        const reviewsResponse = await fetch("/api/profile");
        const reviewData = await reviewsResponse.json();
        if (!reviewsResponse.ok) throw new Error(reviewData.error || "Your reviews could not be loaded.");
        if (active) setReviews(reviewData);
      } catch (requestError) {
        if (active) setError(requestError.message || "Your profile could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    }

    checkUser();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-5xl px-5 py-12">
          <div className="h-56 animate-pulse rounded-3xl bg-zinc-100" aria-label="Loading profile" />
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-5 py-12 text-center">
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-5 inline-flex h-11 items-center rounded-full bg-zinc-950 px-5 font-semibold text-white hover:bg-zinc-800">
            Try again
          </button>
        </main>
      </>
    );
  }

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : "";

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[78vh] max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Your Critiq</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950">Your profile</h1>
          </div>
          <Link href="/settings" className="inline-flex h-11 items-center rounded-full border border-zinc-300 px-5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50">Edit profile</Link>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}

        <section className="mt-8 flex flex-wrap items-center gap-5 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-3xl font-semibold text-red-600" aria-hidden="true">
            {user?.username?.charAt(0)?.toUpperCase() || "C"}
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-zinc-950">{user?.username || "Critiq member"}</h2>
            <p className="mt-1 text-zinc-600">{user?.email}</p>
            <p className="mt-2 text-sm text-zinc-500">{joinedDate ? `Member since ${joinedDate}` : "Critiq member"}</p>
          </div>
        </section>

        <section aria-label="Review statistics" className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <p className="text-sm text-zinc-500">Reviews published</p>
            <p className="mt-2 text-3xl font-semibold text-zinc-950">{reviews.length}</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <p className="text-sm text-zinc-500">Your average rating</p>
            <p className="mt-2 text-3xl font-semibold text-zinc-950">
              {reviews.length ? (reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length).toFixed(1) : "—"}
              {reviews.length > 0 && <span className="ml-1 text-lg text-amber-500" aria-hidden="true">★</span>}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <p className="text-sm text-zinc-500">Categories reviewed</p>
            <p className="mt-2 text-3xl font-semibold text-zinc-950">{new Set(reviews.map((review) => review.category).filter(Boolean)).size}</p>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-500">Your contributions</p>
              <h2 className="mt-1 text-2xl font-semibold text-zinc-950">Recent reviews</h2>
            </div>
            <Link href="/Categories" className="text-sm font-semibold text-red-600 hover:underline">Find a place to review →</Link>
          </div>
          {reviews.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
              <h3 className="font-semibold text-zinc-900">Your first review starts here</h3>
              <p className="mt-2 text-sm text-zinc-600">Tell the community about a place you know well.</p>
              <Link href="/Categories" className="mt-5 inline-flex h-11 items-center rounded-full bg-red-500 px-5 font-semibold text-white hover:bg-red-600">Explore categories</Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {reviews.slice(0, 6).map((review) => (
                <Link
                  key={review.id}
                  href={`/Categories/review?name=${encodeURIComponent(review.company)}&category=${encodeURIComponent(review.category || "Places")}`}
                  className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-red-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-red-600">{review.category}</p>
                      <h3 className="mt-1 font-semibold text-zinc-950">{review.title}</h3>
                      <p className="mt-1 text-sm text-zinc-500">{review.company}</p>
                    </div>
                    <span className="shrink-0 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(Number(review.rating || 0))}</span>
                  </div>
                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-zinc-600">{review.content}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}