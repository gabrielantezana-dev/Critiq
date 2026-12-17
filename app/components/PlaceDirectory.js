"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PlaceImage from "@/app/components/PlaceImage";

function ratingFor(reviews, placeName) {
  const placeReviews = reviews.filter((review) => review.company === placeName);
  if (!placeReviews.length) return null;

  return {
    average: placeReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / placeReviews.length,
    count: placeReviews.length,
  };
}

function reviewHref(place) {
  const params = new URLSearchParams({
    name: place.name,
    category: place.category,
  });
  if (place.address) params.set("address", place.address);
  if (place.imageUrl) params.set("image", place.imageUrl);
  if (place.imageSource) params.set("imageSource", place.imageSource);
  return `/Categories/review?${params.toString()}`;
}

export default function PlaceDirectory({ category, compact = false }) {
  const [locationQuery, setLocationQuery] = useState("");
  const [radius, setRadius] = useState(10000);
  const [places, setPlaces] = useState([]);
  const [locationLabel, setLocationLabel] = useState("");
  const [reviews, setReviews] = useState([]);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);
  const [reviewsError, setReviewsError] = useState("");
  const [imageLookupFailed, setImageLookupFailed] = useState(false);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/reviews")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Community ratings are unavailable.");
        return data;
      })
      .then((data) => {
        if (active && Array.isArray(data)) {
          setReviews(data);
          setReviewsError("");
        }
      })
      .catch((requestError) => {
        if (active) setReviewsError(requestError.message || "Community ratings are unavailable.");
      })
      .finally(() => {
        if (active) setReviewsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  async function searchNearby(searchLocation) {
    setError("");
    setPlaces([]);
    setSearched(false);
    setImageLookupFailed(false);
    setLoading(true);

    const params = new URLSearchParams({
      category,
      radius: String(radius),
      ...searchLocation,
    });

    try {
      const response = await fetch(`/api/places/nearby?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Nearby places could not be loaded.");
      setPlaces(Array.isArray(data.places) ? data.places : []);
      setLocationLabel(data.locationLabel || "your selected location");
      setImageLookupFailed(Boolean(data.imageLookupFailed));
      setSearched(true);
    } catch (requestError) {
      setError(requestError.message || "Nearby places could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  function useCurrentLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError("Location access is not available in this browser. Search for a city or address instead.");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        searchNearby({ lat: String(coords.latitude), lon: String(coords.longitude) });
      },
      (locationError) => {
        const message = locationError.code === locationError.PERMISSION_DENIED
          ? "Location permission was denied. Search for a city or address instead."
          : "Your location could not be determined. Search for a city or address instead.";
        setError(message);
        setLoading(false);
      },
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 15000 }
    );
  }

  function searchByAddress(event) {
    event.preventDefault();
    const query = locationQuery.trim();
    if (query.length < 2) {
      setError("Enter a city, neighborhood, or address to search.");
      return;
    }
    searchNearby({ location: query });
  }

  const heading = category === "All" ? "Find places near you" : `Find ${category.toLowerCase()} nearby`;

  return (
    <div className={`mx-auto max-w-7xl px-5 sm:px-8 ${compact ? "py-12 sm:py-16" : "pb-20 pt-10"}`}>
      <div className="mb-8 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-600">
          {category === "All" ? "Explore nearby" : `Explore ${category}`}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">{heading}</h1>
        <p className="mt-4 leading-7 text-zinc-600">
          Listings and addresses come from OpenStreetMap. Photos are shown only when the place links directly to a Wikimedia Commons file; otherwise you&apos;ll see “No image.”
        </p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_auto] md:items-end">
        <form onSubmit={searchByAddress} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 text-sm font-medium text-zinc-800">
            Search a city, neighborhood, or address
            <input
              value={locationQuery}
              onChange={(event) => setLocationQuery(event.target.value)}
              maxLength={120}
              placeholder="e.g. Austin, Texas"
              className="mt-1.5 h-12 w-full rounded-xl border border-zinc-300 px-4 text-zinc-950 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100"
            />
          </label>
          <button type="submit" disabled={loading} className="h-12 shrink-0 rounded-full bg-zinc-950 px-5 font-semibold text-white hover:bg-zinc-800 disabled:opacity-60">
            Search area
          </button>
        </form>

        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-medium text-zinc-800">
            Search radius
            <select
              value={radius}
              onChange={(event) => setRadius(Number(event.target.value))}
              className="mt-1.5 h-12 rounded-xl border border-zinc-300 bg-white px-3 text-zinc-900"
            >
              <option value={5000}>5 km</option>
              <option value={10000}>10 km</option>
              <option value={25000}>25 km</option>
            </select>
          </label>
          <button type="button" onClick={useCurrentLocation} disabled={loading} className="h-12 rounded-full bg-red-500 px-5 font-semibold text-white hover:bg-red-600 disabled:opacity-60">
            {loading ? "Searching…" : "Use my location"}
          </button>
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-zinc-500">
        Your location is sent to OpenStreetMap-powered search providers to run this search. Critiq does not save it to your account.
      </p>

      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      {reviewsError && <p role="status" className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{reviewsError}</p>}
      {imageLookupFailed && <p role="status" className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Place results loaded, but Wikimedia photos could not be checked. Try again later.</p>}

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Searching nearby places">
          {[1, 2, 3].map((item) => <div key={item} className="h-80 animate-pulse rounded-2xl bg-zinc-100" />)}
        </div>
      ) : places.length > 0 ? (
        <>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold text-zinc-950">{places.length} nearby {places.length === 1 ? "place" : "places"}</h2>
              <p className="mt-1 text-sm text-zinc-600">Within {radius / 1000} km of {locationLabel}</p>
            </div>
            <p className="text-xs text-zinc-500">Data © OpenStreetMap contributors</p>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((place) => {
              const rating = ratingFor(reviews, place.name);
              return (
                <article key={place.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="group relative aspect-[16/10] bg-zinc-200">
                    <PlaceImage src={place.imageUrl} alt={place.name} className="transition duration-300 group-hover:scale-[1.03]" />
                    {place.imageSource && (
                      <a href={place.imageSource} target="_blank" rel="noreferrer" className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white hover:bg-black">
                        Wikimedia Commons photo
                      </a>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-red-600">{place.category}</p>
                        <h2 className="mt-1 text-xl font-semibold text-zinc-950">{place.name}</h2>
                      </div>
                      <span className="shrink-0 rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600">{place.distanceKm.toFixed(1)} km</span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-zinc-700">
                      {place.address || "Street address not listed in OpenStreetMap."}
                    </p>

                    {(place.openingHours || place.phone || place.website) && (
                      <dl className="mt-3 space-y-1 text-xs leading-5 text-zinc-600">
                        {place.openingHours && <div><dt className="inline font-semibold">Hours: </dt><dd className="inline">{place.openingHours}</dd></div>}
                        {place.phone && <div><dt className="inline font-semibold">Phone: </dt><dd className="inline">{place.phone}</dd></div>}
                        {place.website && <div><dt className="inline font-semibold">Website: </dt><dd className="inline"><a href={place.website} target="_blank" rel="noreferrer" className="break-all text-red-600 underline">{place.website}</a></dd></div>}
                      </dl>
                    )}

                    <div className="mt-4 flex min-h-6 items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                      {rating ? (
                        <span className="text-sm font-medium text-zinc-700">
                          <span className="mr-1 text-amber-500" aria-hidden="true">★</span>
                          {rating.average.toFixed(1)} <span className="text-zinc-500">({rating.count})</span>
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-500">
                          {reviewsError ? "Rating unavailable" : reviewsLoaded ? "No Critiq rating yet" : "Loading rating…"}
                        </span>
                      )}
                      <a href={place.mapUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-zinc-700 underline underline-offset-2">OpenStreetMap</a>
                    </div>
                    <Link href={reviewHref(place)} className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-red-500 px-4 text-sm font-semibold text-white hover:bg-red-600">
                      Read or write Critiq reviews
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : searched && !error ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <h2 className="text-xl font-semibold text-zinc-900">No named places found nearby</h2>
          <p className="mt-2 text-zinc-600">Try a larger search radius or another location. OpenStreetMap coverage varies by area.</p>
        </div>
      ) : !loading && !error ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-10 text-center">
          <h2 className="text-xl font-semibold text-zinc-900">Choose an area to get started</h2>
          <p className="mt-2 text-zinc-600">Use your location or enter a city or address to see real nearby places.</p>
        </div>
      ) : null}

      <p className="mt-8 text-center text-xs text-zinc-500">
        Place data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap contributors</a>. Photos link to their Wikimedia Commons source.
      </p>
    </div>
  );
}
