"use client";

import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

const categories = ["restaurant", "hotel", "park", "gym", "museum"];

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [location, setLocation] = useState("");
  const [coordinates, setCoordinates] = useState(null);
  const [radius, setRadius] = useState("5000");
  const [selectedCategory, setSelectedCategory] = useState("restaurant");
  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState("Choose a place to discover nearby businesses.");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/me").then(async (response) => {
      if (!response.ok) {
        window.location.href = "/login";
        return;
      }
      setUser(await response.json());
    });
  }, []);

  async function searchPlaces(selectedCoordinates = coordinates, query = location) {
    if (!selectedCoordinates && !query.trim()) {
      setStatus("Enter a city, address, or neighborhood first, or use your location.");
      return;
    }
    setLoading(true);
    setStatus("Finding real places nearby...");
    try {
      const params = new URLSearchParams({ category: selectedCategory, radius });
      if (selectedCoordinates) {
        params.set("lat", selectedCoordinates.latitude);
        params.set("lon", selectedCoordinates.longitude);
        params.set("location", selectedCoordinates.label || "Selected location");
      } else {
        params.set("location", query.trim());
      }
      const response = await fetch(`/api/places?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setPlaces(data.places || []);
      setStatus(data.places?.length ? `${data.places.length} places found near ${data.location?.label || query}.` : "No matching places found within this radius.");
      enrichImages(data.places || []);
    } catch (error) {
      setStatus(error.message || "Places could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  async function enrichImages(nextPlaces) {
    const candidates = nextPlaces;
    if (!candidates.length) return;
    try {
      const response = await fetch("/api/places/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ places: candidates }),
      });
      if (!response.ok) return;
      const data = await response.json();
      setPlaces((currentPlaces) => currentPlaces.map((place) => {
        const index = candidates.findIndex((candidate) => candidate.id === place.id);
        const enriched = index >= 0 ? data.images?.[index] : null;
        return enriched ? { ...place, image: enriched.image, imageSource: enriched.imageSource, imageVerified: enriched.imageVerified } : place;
      }));
    } catch {
      // Keep the category placeholder when enrichment is unavailable.
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setStatus("Location is not supported by this browser.");
      return;
    }
    setStatus("Requesting your location...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const nextCoordinates = { latitude: coords.latitude, longitude: coords.longitude, label: `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}` };
        setLocation(nextCoordinates.label);
        setCoordinates(nextCoordinates);
      },
      (error) => setStatus(error.code === error.PERMISSION_DENIED ? "Location permission was denied. Enter a place instead." : "Your location could not be determined. Enter a place instead."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  }

  return (
    <main className="min-h-screen bg-red-200">
      <Navbar />
      <section className="mx-auto min-h-[calc(100vh-80px)] max-w-7xl bg-white px-5 py-10 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-widest text-red-500">Your local guide</p>
          <h1 className="mt-2 text-4xl font-bold text-gray-950">Where do you want to explore{user?.username ? `, ${user.username}` : ""}?</h1>
          <p className="mt-3 text-lg text-gray-600">Use your location or name a place. Critiq finds real nearby businesses from Geoapify and OpenStreetMap.</p>
        </div>
        <div className="mt-8 max-w-4xl rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => <button key={category} type="button" onClick={() => setSelectedCategory(category)} className={`rounded-full px-4 py-2 capitalize ${selectedCategory === category ? "bg-black text-white" : "bg-white text-gray-700 ring-1 ring-gray-300"}`}>{category}s</button>)}
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input value={location} onChange={(event) => { setLocation(event.target.value); setCoordinates(null); }} onKeyDown={(event) => event.key === "Enter" && searchPlaces(null)} placeholder="City, address, or neighborhood" className="min-h-12 flex-1 rounded-lg border border-gray-300 bg-white px-4 text-gray-900" />
            <button type="button" onClick={useMyLocation} className="min-h-12 rounded-lg border border-gray-300 bg-white px-4 font-semibold text-gray-900 hover:bg-gray-100">Use my location</button>
            <select value={radius} onChange={(event) => setRadius(event.target.value)} className="min-h-12 rounded-lg border border-gray-300 bg-white px-3 text-gray-900" aria-label="Search radius">
              <option value="1000">Within 1 km</option><option value="5000">Within 5 km</option><option value="10000">Within 10 km</option><option value="25000">Within 25 km</option>
            </select>
            <button type="button" onClick={() => searchPlaces()} disabled={loading} className="min-h-12 rounded-lg bg-red-500 px-6 font-semibold text-white hover:bg-red-600 disabled:opacity-60">{loading ? "Searching..." : "Explore"}</button>
          </div>
          <p className="mt-3 text-sm text-gray-600" aria-live="polite">{status}</p>
        </div>
        {places.length > 0 && <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{places.map((place) => <article key={place.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">{place.image ? <img src={place.image} alt={`${place.name} preview`} className="h-44 w-full object-cover" /> : <div className="flex h-44 w-full items-center justify-center bg-gray-100 text-gray-400" aria-label="No verified business image"><svg aria-hidden="true" className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m21 15-4.5-4.5L8 19" /></svg></div>}<div className="p-5"><div className="flex items-start justify-between gap-3"><h2 className="text-xl font-bold text-gray-950">{place.name}</h2>{place.rating && <span className="shrink-0 font-semibold text-red-500">{place.rating} / 5</span>}</div><p className="mt-2 text-sm text-gray-600">{place.address}</p>{place.distance !== undefined && <p className="mt-2 text-sm text-gray-500">{place.distance < 1000 ? `${Math.round(place.distance)} m away` : `${(place.distance / 1000).toFixed(2)} km away`}</p>}{place.phone && <p className="mt-2 text-sm text-gray-600">{place.phone}</p>}<p className="mt-4 text-xs text-gray-400">Data from {place.provider}{place.imageSource ? ` · Image: ${place.imageSource}` : " · No verified image"}</p><div className="mt-5 flex flex-wrap gap-3"><a href={place.mapsUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white">Open map</a>{place.website && <a href={place.website} target="_blank" rel="noreferrer" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-900">Website</a>}<a href={`/Categories/review?name=${encodeURIComponent(place.name)}&category=${selectedCategory}`} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-900">Critiq reviews</a></div></div></article>)}</div>}
      </section>
    </main>
  );
}