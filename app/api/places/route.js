const geoapifyCategories = {
    restaurant: "catering.restaurant",
    hotel: "accommodation.hotel",
    park: "leisure.park",
    gym: "sport.fitness",
    museum: "entertainment.museum",
};

function distanceInMeters(latitude, longitude, targetLatitude, targetLongitude) {
    const earthRadius = 6371000;
    const latitudeDelta = (targetLatitude - latitude) * Math.PI / 180;
    const longitudeDelta = (targetLongitude - longitude) * Math.PI / 180;
    const value = Math.sin(latitudeDelta / 2) ** 2 + Math.cos(latitude * Math.PI / 180) * Math.cos(targetLatitude * Math.PI / 180) * Math.sin(longitudeDelta / 2) ** 2;
    return Math.round(earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value)));
}

async function geocodeLocation(location, apiKey) {
    const response = await fetch(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(location)}&limit=1&apiKey=${encodeURIComponent(apiKey)}`, { cache: "no-store" });
    if (!response.ok) throw new Error("Manual location could not be geocoded");
    const data = await response.json();
    const result = data.results?.[0] || data.features?.[0]?.properties;
    const resultLatitude = result?.lat ?? data.features?.[0]?.geometry?.coordinates?.[1];
    const resultLongitude = result?.lon ?? data.features?.[0]?.geometry?.coordinates?.[0];
    if (!Number.isFinite(Number(resultLatitude)) || !Number.isFinite(Number(resultLongitude))) throw new Error("Manual location could not be found");
    return { latitude: Number(resultLatitude), longitude: Number(resultLongitude), label: result.formatted || location };
}

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const location = searchParams.get("location");
    const category = searchParams.get("category") || "restaurant";
    const radius = Number(searchParams.get("radius") || 5000);
    const latitudeParam = searchParams.get("lat");
    const longitudeParam = searchParams.get("lon");
    const latitude = latitudeParam === null ? NaN : Number(latitudeParam);
    const longitude = longitudeParam === null ? NaN : Number(longitudeParam);
    const apiKey = process.env.GEOAPIFY_API_KEY;
    if (!apiKey) return Response.json({ error: "GEOAPIFY_API_KEY is not configured. Add it to .env.local." }, { status: 503 });
    if (!geoapifyCategories[category]) return Response.json({ error: "Unsupported place category" }, { status: 400 });
    if (!Number.isFinite(radius) || radius < 100 || radius > 50000) return Response.json({ error: "Radius must be between 100 and 50,000 meters" }, { status: 400 });

    let selectedLocation;
    if (Number.isFinite(latitude) && Number.isFinite(longitude) && latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180) {
        selectedLocation = { latitude, longitude, label: location || "Selected location" };
    } else if (location?.trim()) {
        try {
            selectedLocation = await geocodeLocation(location.trim(), apiKey);
        } catch (error) {
            return Response.json({ error: error.message }, { status: 400 });
        }
    } else {
        return Response.json({ error: "Choose a location or allow GPS access first" }, { status: 400 });
    }

    const filter = `circle:${selectedLocation.longitude},${selectedLocation.latitude},${radius}`;
    const url = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(geoapifyCategories[category])}&filter=${encodeURIComponent(filter)}&limit=20&apiKey=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return Response.json({ error: "Geoapify place search failed" }, { status: 502 });
    const data = await response.json();
    const places = (await Promise.all((data.features || []).map(async ({ properties }) => {
        const placeLatitude = Number(properties.lat);
        const placeLongitude = Number(properties.lon);
        const rawImage = properties.datasource?.raw?.image || properties.datasource?.raw?.image_url;
        const image = typeof rawImage === "string" && /^https?:\/\//i.test(rawImage) ? rawImage : null;
        return {
            id: properties.place_id,
            name: properties.name || properties.address_line1,
            address: properties.formatted || properties.address_line1,
            city: properties.city || null,
            state: properties.state || properties.state_code || null,
            category,
            latitude: placeLatitude,
            longitude: placeLongitude,
            distance: distanceInMeters(selectedLocation.latitude, selectedLocation.longitude, placeLatitude, placeLongitude),
            phone: properties.contact?.phone || properties.datasource?.raw?.phone,
            website: properties.website || properties.datasource?.raw?.website,
            image: null,
            providerImage: image,
            imageSource: null,
            imageVerified: false,
            rating: properties.rating,
            mapsUrl: `https://www.openstreetmap.org/?mlat=${placeLatitude}&mlon=${placeLongitude}#map=18/${placeLatitude}/${placeLongitude}`,
            provider: "Geoapify / OpenStreetMap",
        };
    }))).filter((place) => place.name && Number.isFinite(place.latitude) && Number.isFinite(place.longitude)).sort((first, second) => first.distance - second.distance);
    return Response.json({ places, location: selectedLocation, provider: "Geoapify / OpenStreetMap" });
}
