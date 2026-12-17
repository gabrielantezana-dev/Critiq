const CATEGORY_TAGS = {
  Hotels: [["tourism", ["hotel", "motel", "guest_house", "hostel", "chalet", "apartment"]]],
  Restaurants: [["amenity", ["restaurant", "cafe", "fast_food", "food_court"]]],
  Parks: [["leisure", ["park", "garden", "nature_reserve", "recreation_ground"]]],
  Gyms: [["leisure", ["fitness_centre", "sports_centre"]], ["amenity", ["gym", "sports_centre"]]],
  Museums: [["tourism", ["museum"]]],
};
const ALLOWED_RADII = [5000, 10000, 25000];
const OVERPASS_ENDPOINTS = [
  "https://maps.vk.com/osm/tools/overpass/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

function validCoordinates(lat, lon) {
  return Number.isFinite(lat) && lat >= -90 && lat <= 90
    && Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

function buildOverpassQuery(category, radius, lat, lon) {
  const filters = category === "All"
    ? Object.values(CATEGORY_TAGS).flat()
    : CATEGORY_TAGS[category];
  const selectors = filters.map(([key, values]) =>
    `nwr(around:${radius},${lat},${lon})["name"]["${key}"~"^(${values.join("|")})$"];`
  ).join("\n");
  return `[out:json][timeout:20];(${selectors});out center tags;`;
}

function categoryFor(tags) {
  for (const [category, filters] of Object.entries(CATEGORY_TAGS)) {
    if (filters.some(([key, values]) => values.includes(tags[key]))) return category;
  }
  return "Places";
}

function getAddress(tags) {
  if (tags["addr:full"]) return tags["addr:full"];

  const street = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  const locality = tags["addr:city"] || tags["addr:town"] || tags["addr:village"] || tags["addr:municipality"];
  const parts = [street || tags["addr:place"], tags["addr:suburb"], locality, tags["addr:state"], tags["addr:postcode"], tags["addr:country"]]
    .filter((value, index, values) => value && values.indexOf(value) === index);
  return parts.join(", ");
}

function distanceInKm(lat1, lon1, lat2, lon2) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const deltaLat = radians(lat2 - lat1);
  const deltaLon = radians(lon2 - lon1);
  const haversine = Math.sin(deltaLat / 2) ** 2
    + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(deltaLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function parseCommonsFile(value) {
  if (typeof value !== "string" || value.length > 300) return "";
  let title = value.trim();

  if (/^https:\/\//i.test(title)) {
    try {
      const url = new URL(title);
      if (url.hostname !== "commons.wikimedia.org") return "";
      const match = url.pathname.match(/^\/wiki\/(?:File|Image):(.+)$/i);
      if (!match) return "";
      title = decodeURIComponent(match[1]);
    } catch {
      return "";
    }
  }

  title = title.replace(/^commons:/i, "");
  const match = title.match(/^(?:File|Image):(.+)$/i);
  return match && match[1].trim() ? `File:${match[1].trim().replace(/_/g, " ")}` : "";
}

function normalizeCommonsTitle(title) {
  return title.replace(/^File:/i, "").replace(/[_\s]+/g, " ").trim().toLowerCase();
}

async function getWikimediaImages(places, userAgent) {
  const titleByPlaceId = new Map();
  for (const place of places) {
    const fileTitle = parseCommonsFile(place.tags.wikimedia_commons);
    if (fileTitle) titleByPlaceId.set(place.id, fileTitle);
  }
  const titles = [...new Set(titleByPlaceId.values())].slice(0, 40);
  if (titles.length === 0) return { images: new Map(), failed: false };

  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("titles", titles.join("|"));
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url");
  url.searchParams.set("iiurlwidth", "900");
  url.searchParams.set("format", "json");

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": userAgent },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return { images: new Map(), failed: true };

    const payload = await response.json();
    const images = new Map();
    for (const page of Object.values(payload.query?.pages || {})) {
      const info = page.imageinfo?.[0];
      if (!info?.thumburl || !info?.descriptionurl) continue;

      const imageUrl = new URL(info.thumburl);
      const sourceUrl = new URL(info.descriptionurl);
      if (imageUrl.protocol !== "https:"
        || !["upload.wikimedia.org", "thumb.wikimedia.org"].includes(imageUrl.hostname)
        || sourceUrl.protocol !== "https:" || sourceUrl.hostname !== "commons.wikimedia.org") continue;

      images.set(normalizeCommonsTitle(page.title), {
        imageUrl: imageUrl.toString(),
        imageSource: sourceUrl.toString(),
      });
    }

    const byPlaceId = new Map();
    for (const [placeId, title] of titleByPlaceId) {
      const image = images.get(normalizeCommonsTitle(title));
      if (image) byPlaceId.set(placeId, image);
    }
    return { images: byPlaceId, failed: false };
  } catch {
    return { images: new Map(), failed: true };
  }
}

async function geocodeLocation(query, userAgent) {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");

  const response = await fetch(url, {
    headers: { "User-Agent": userAgent, "Accept-Language": "en" },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    console.warn("[nearby] Nominatim returned a non-success status", {
      status: response.status,
      contentType: response.headers.get("content-type"),
    });
    return { error: "OpenStreetMap location search is temporarily unavailable." };
  }

  const results = await response.json();
  const result = Array.isArray(results) ? results[0] : null;
  const lat = Number(result?.lat);
  const lon = Number(result?.lon);
  if (!result || !validCoordinates(lat, lon)) {
    return { error: "We couldn't find that location. Try a nearby city or address.", status: 404 };
  }
  return { lat, lon, label: result.display_name || query };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || "";
  const radius = Number(searchParams.get("radius"));
  if (category !== "All" && !CATEGORY_TAGS[category]) {
    return Response.json({ error: "Choose a valid place category." }, { status: 400 });
  }
  if (!ALLOWED_RADII.includes(radius)) {
    return Response.json({ error: "Choose a supported search distance." }, { status: 400 });
  }

  const rawLat = searchParams.get("lat");
  const rawLon = searchParams.get("lon");
  const locationQuery = searchParams.get("location")?.trim() || "";
  let lat;
  let lon;
  let locationLabel = "your current location";
  const userAgent = `Critiq/0.1 (${new URL(request.url).origin})`;

  if (rawLat !== null || rawLon !== null) {
    if (rawLat === null || rawLon === null) {
      return Response.json({ error: "Both location coordinates are required." }, { status: 400 });
    }
    lat = Number(rawLat);
    lon = Number(rawLon);
    if (!validCoordinates(lat, lon)) {
      return Response.json({ error: "The location coordinates are invalid." }, { status: 400 });
    }
  } else if (locationQuery.length >= 2 && locationQuery.length <= 120) {
    try {
      const result = await geocodeLocation(locationQuery, userAgent);
      if (result.error) return Response.json({ error: result.error }, { status: result.status || 503 });
      ({ lat, lon, label: locationLabel } = result);
    } catch (error) {
      console.error("[nearby] Nominatim request failed", {
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
      return Response.json({ error: "OpenStreetMap location search is temporarily unavailable." }, { status: 503 });
    }
  } else {
    return Response.json({ error: "Share your location or enter a city or address to search." }, { status: 400 });
  }

  const query = buildOverpassQuery(category, radius, lat, lon);
  let elements;
  let upstreamResponseReceived = false;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    const overpassUrl = new URL(endpoint);
    overpassUrl.searchParams.set("data", query);
    try {
      const response = await fetch(overpassUrl, {
        headers: { "User-Agent": userAgent },
        cache: "no-store",
        signal: AbortSignal.timeout(18000),
      });
      upstreamResponseReceived = true;
      if (!response.ok) {
        console.warn("[nearby] Overpass endpoint returned a non-success status", {
          endpoint,
          status: response.status,
          contentType: response.headers.get("content-type"),
        });
        continue;
      }

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        console.warn("[nearby] Overpass endpoint returned an unexpected content type", {
          endpoint,
          contentType,
        });
        continue;
      }

      const data = await response.json();
      if (!Array.isArray(data.elements)) {
        console.warn("[nearby] Overpass endpoint returned an invalid response shape", { endpoint });
        continue;
      }
      elements = data.elements;
      break;
    } catch (error) {
      console.error("[nearby] Overpass request failed", {
        endpoint,
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
      continue;
    }
  }
  if (!elements && upstreamResponseReceived) {
    return Response.json({ error: "OpenStreetMap place search is temporarily unavailable." }, { status: 503 });
  }
  if (!elements) {
    return Response.json({ error: "OpenStreetMap could not be reached. Please try again later." }, { status: 503 });
  }

  const candidates = elements
    .map((element) => {
      const point = element.lat !== undefined ? element : element.center;
      if (!point || !Number.isFinite(point.lat) || !Number.isFinite(point.lon)) return null;
      const tags = element.tags || {};
      const name = tags.name || tags["name:en"];
      if (!name) return null;
      return {
        id: `${element.type}/${element.id}`,
        name,
        category: category === "All" ? categoryFor(tags) : category,
        address: getAddress(tags),
        latitude: point.lat,
        longitude: point.lon,
        distanceKm: distanceInKm(lat, lon, point.lat, point.lon),
        website: tags.website || tags["contact:website"] || "",
        phone: tags.phone || tags["contact:phone"] || "",
        openingHours: tags.opening_hours || "",
        mapUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
        tags,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 40);

  const { images, failed: imageLookupFailed } = await getWikimediaImages(
    candidates,
    userAgent
  );
  const places = candidates.map(({ tags, ...place }) => ({
    ...place,
    ...(images.get(place.id) || {}),
  }));

  return Response.json({
    places,
    locationLabel,
    radiusMeters: radius,
    imageLookupFailed,
  });
}
