"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/app/components/Navbar";
import PlaceImage from "@/app/components/PlaceImage";
import { categories } from "@/lib/places";

function isWikimediaSource(src) {
  try {
    const url = new URL(src);
    return url.protocol === "https:"
      && url.hostname === "commons.wikimedia.org"
      && url.pathname.startsWith("/wiki/File:");
  } catch {
    return false;
  }
}

export default function ReviewClient() {
  const searchParams = useSearchParams();
  const businessName = searchParams.get("name")?.trim() || "";
  const selectedCategory = searchParams.get("category") || "";
  const category = categories.some((item) => item.title === selectedCategory) ? selectedCategory : "Places";
  const address = searchParams.get("address")?.trim() || "";
  const image = searchParams.get("image") || "";
  const imageSource = searchParams.get("imageSource") || "";
  const [reviews, setReviews] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!businessName) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setLoadError("");
    setReviews([]);

    fetch(`/api/reviews?company=${encodeURIComponent(businessName)}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Reviews could not be loaded.");
        return data;
      })
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch((error) => {
        if (error.name !== "AbortError") setLoadError(error.message || "Reviews could not be loaded.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [businessName]);

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length
    : null;

  async function submitReview(event) {
    event.preventDefault();
    setSubmitError("");
    setSuccess("");

    if (rating < 1) {
      setSubmitError("Choose a star rating before publishing.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          rating,
          company: businessName,
          category,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setSubmitError(data.error || "Your review could not be published.");
        return;
      }

      setReviews((previous) => [data, ...previous]);
      setTitle("");
      setContent("");
      setRating(0);
      setSuccess("Your review is live. Thanks for sharing your experience.");
    } catch {
      setSubmitError("Unable to reach Critiq. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!businessName) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-3xl px-5 py-20 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">Place not selected</p>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-950">Choose somewhere to explore</h1>
          <p className="mt-3 text-zinc-600">Open a place from a category to read or write its reviews.</p>
          <Link href="/Categories" className="mt-7 inline-flex h-12 items-center rounded-full bg-zinc-950 px-6 font-semibold text-white">Browse categories</Link>
        </main>
      </>
    );
  }

  const backHref = categories.some((item) => item.title === category) ? `/Categories/${category}` : "/Categories";

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
        <Link href={backHref} className="text-sm font-semibold text-red-600 hover:text-red-700">
          ← Back to {category}
        </Link>

        <section className="mt-5 grid overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm md:grid-cols-[0.9fr_1.1fr]">
          <div className="relative min-h-64 bg-zinc-200 md:min-h-80">
            <PlaceImage src={image} alt={businessName} sizes="(max-width: 768px) 100vw, 45vw" />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">{category}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">{businessName}</h1>
            <p className="mt-2 text-sm text-zinc-600">{address || "Address not provided by OpenStreetMap."}</p>
            {isWikimediaSource(imageSource) && (
              <a href={imageSource} target="_blank" rel="noreferrer" className="mt-2 text-xs text-zinc-500 underline">
                View photo source and license
              </a>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-amber-500" aria-label={averageRating ? `${averageRating.toFixed(1)} out of 5 stars` : "No ratings yet"}>
                {averageRating ? "★".repeat(Math.round(averageRating)) : "☆☆☆☆☆"}
              </span>
              <span className="font-semibold text-zinc-900">
                {loadError ? "Unavailable" : loading ? "Loading…" : averageRating ? averageRating.toFixed(1) : "Not rated yet"}
              </span>
              <span className="text-sm text-zinc-500">
                {loadError ? "Reviews unavailable" : loading ? "Loading reviews" : reviews.length ? `${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}` : "Be the first to share"}
              </span>
            </div>
          </div>
        </section>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.4fr_0.8fr]">
          <section aria-labelledby="reviews-heading">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-500">Community notes</p>
                <h2 id="reviews-heading" className="mt-1 text-2xl font-semibold text-zinc-950">Guest reviews</h2>
              </div>
            </div>
            {loadError && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{loadError}</p>}
            {loading ? (
              <div className="mt-5 animate-pulse space-y-3" aria-label="Loading reviews">
                {[1, 2].map((item) => <div key={item} className="h-28 rounded-2xl bg-zinc-100" />)}
              </div>
            ) : loadError ? null : reviews.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-zinc-300 bg-white p-8">
                <p className="font-semibold text-zinc-900">No reviews yet</p>
                <p className="mt-2 text-sm leading-6 text-zinc-600">Be the first to share a helpful, honest experience about this place.</p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {reviews.map((review) => (
                  <article key={review.id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-zinc-950">{review.title}</h3>
                        <p className="mt-1 text-xs text-zinc-500">
                          {review.username || "Critiq member"}
                          {review.created_at && ` · ${new Date(review.created_at).toLocaleDateString()}`}
                        </p>
                      </div>
                      <span className="font-medium text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                        {"★".repeat(Number(review.rating))}
                        <span className="ml-1 text-sm text-zinc-600">{review.rating}/5</span>
                      </span>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-zinc-700">{review.content}</p>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-red-600">Your turn</p>
            <h2 className="mt-2 text-xl font-semibold text-zinc-950">Write a review</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">A specific, thoughtful review helps the next person make a better choice.</p>

            <form onSubmit={submitReview} className="mt-5 space-y-4">
              <fieldset>
                <legend className="text-sm font-medium text-zinc-800">Your rating</legend>
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      aria-label={`${star} star${star === 1 ? "" : "s"}`}
                      aria-pressed={star <= rating}
                      className={`rounded p-1 text-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600 ${star <= rating ? "text-amber-500" : "text-zinc-300 hover:text-amber-400"}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm font-medium text-zinc-800">
                Review title
                <input
                  required
                  minLength={3}
                  maxLength={120}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="What should people know?"
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-zinc-900 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                />
              </label>

              <label className="block text-sm font-medium text-zinc-800">
                Your experience
                <textarea
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={5}
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Share the details that would help someone decide…"
                  className="mt-1.5 w-full resize-y rounded-xl border border-zinc-300 px-3 py-2.5 text-zinc-900 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
                />
                <span className="mt-1 block text-right text-xs text-zinc-500">{content.length}/3000</span>
              </label>

              {submitError && (
                <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
                  {submitError}
                  {submitError.toLowerCase().includes("log in") && (
                    <Link href={`/login?next=${encodeURIComponent(`/Categories/review?name=${businessName}&category=${category}`)}`} className="ml-1 font-semibold underline">Sign in</Link>
                  )}
                </div>
              )}
              {success && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{success}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-red-500 px-5 font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Publishing…" : "Publish review"}
              </button>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
