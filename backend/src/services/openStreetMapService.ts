import { AppError } from "../utils/AppError.ts";

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";

export interface GeocodeOutput {
  lat: number;
  lng: number;
  city: string | null;
  formattedAddress: string | null;
  placeId: string | null;
  attribution: string;
}

type NominatimAddress = {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
};

type NominatimPlace = {
  place_id?: number;
  lat?: string;
  lon?: string;
  display_name?: string;
  licence?: string;
  address?: NominatimAddress;
  error?: string;
};

export class GeocodingApiError extends AppError {
  constructor(statusCode: number, message: string) {
    super(statusCode, message);
    this.name = "GeocodingApiError";
  }
}

const cache = new Map<string, GeocodeOutput | null>();
let nextAllowedRequestAt = 0;

function getUserAgent(): string {
  const userAgent = process.env.NOMINATIM_USER_AGENT?.trim();
  if (!userAgent) {
    throw new GeocodingApiError(
      500,
      "Variabile NOMINATIM_USER_AGENT mancante nel file .env"
    );
  }
  return userAgent;
}

async function throttleNominatim(): Promise<void> {
  const now = Date.now();
  const waitMs = Math.max(0, nextAllowedRequestAt - now);
  nextAllowedRequestAt = Math.max(now, nextAllowedRequestAt) + 1100;
  if (waitMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
}

function extractCity(address?: NominatimAddress): string | null {
  return (
    address?.city ??
    address?.town ??
    address?.village ??
    address?.municipality ??
    null
  );
}

function mapPlace(place: NominatimPlace): GeocodeOutput | null {
  const lat = Number(place.lat);
  const lng = Number(place.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  return {
    lat,
    lng,
    city: extractCity(place.address),
    formattedAddress: place.display_name ?? null,
    placeId: place.place_id !== undefined ? String(place.place_id) : null,
    attribution: place.licence ?? "Data © OpenStreetMap contributors, ODbL 1.0",
  };
}

async function fetchNominatim<T>(
  path: string,
  params: URLSearchParams
): Promise<T> {
  await throttleNominatim();

  const res = await fetch(`${NOMINATIM_BASE}${path}?${params}`, {
    headers: {
      "User-Agent": getUserAgent(),
      "Accept-Language": "it",
    },
  });

  if (!res.ok) {
    throw new GeocodingApiError(res.status, `Errore Nominatim HTTP ${res.status}`);
  }

  return (await res.json()) as T;
}

// Indirizzo/Posto -> Latitudine e Longitudine
export async function forwardGeocode(address: string): Promise<GeocodeOutput | null> {
  const cacheKey = `forward:${address.trim().toLowerCase()}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey)!;

  const params = new URLSearchParams({
    q: address.trim(),
    format: "jsonv2",
    addressdetails: "1",
    limit: "1"
  });

  const data = await fetchNominatim<NominatimPlace[]>("/search", params);
  const result = data[0] ? mapPlace(data[0]) : null;
  cache.set(cacheKey, result);
  return result;
}

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<GeocodeOutput | null> {
  const cacheKey = `reverse:${lat.toFixed(5)},${lng.toFixed(5)}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey)!;

  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: "jsonv2",
    addressdetails: "1",
  });

  const data = await fetchNominatim<NominatimPlace>("/reverse", params);
  const result = data.error ? null : mapPlace(data);
  cache.set(cacheKey, result);
  return result;
}

export async function resolveCoordinates(
  location: string | null | undefined,
  lat: number | null | undefined,
  lng: number | null | undefined
): Promise<{ lat: number | null; lng: number | null }> {
  if (lat != null && lng != null) return { lat, lng };
  if (!location) return { lat: null, lng: null };
  try {
    const geocoded = await forwardGeocode(location);
    if (geocoded) return { lat: geocoded.lat, lng: geocoded.lng };
  } catch (error) {
    console.warn(`Geocoding fallito per la località "${location}":`, error);
  }
  return { lat: null, lng: null };
}