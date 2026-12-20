import type { LatLng } from '../geo/distance';
import { COUNTRIES, type Continent, type Country } from './countries';
import type { Rng } from './rng';

export type RegionFilter =
  | { kind: 'world' }
  | { kind: 'continent'; continent: Continent }
  | { kind: 'country'; code: string };

export type PanoLookup = (p: LatLng, radiusM: number) => Promise<{ panoId: string; location: LatLng } | null>;

export type Location = { panoId: string; location: LatLng; countryCode: string };

/** Returns the country code at a point, null at sea; codes outside our table may be anything else. */
export type CountryOf = (p: LatLng) => string | null;

export class NoCoverageError extends Error {
  constructor() {
    super("Couldn't find a road with Street View there after 30 tries. Try again, or pick a bigger region.");
    this.name = 'NoCoverageError';
  }
}

const SEARCH_RADIUS_M = 50_000;

export function countriesFor(filter: RegionFilter): Country[] {
  if (filter.kind === 'continent') {
    const cs = COUNTRIES.filter((c) => c.continent === filter.continent);
    if (cs.length) return cs;
  }
  if (filter.kind === 'country') {
    const cs = COUNTRIES.filter((c) => c.code === filter.code);
    if (cs.length) return cs;
  }
  return COUNTRIES;
}

export function pickWeighted(countries: Country[], rng: Rng): Country {
  const total = countries.reduce((s, c) => s + c.weight, 0);
  let r = rng() * total;
  for (const c of countries) {
    r -= c.weight;
    if (r < 0) return c;
  }
  return countries[countries.length - 1];
}

export function randomPointIn([south, west, north, east]: Country['bbox'], rng: Rng): LatLng {
  // Uniform by area: sample sin(lat) uniformly so high latitudes aren't over-represented.
  const s = Math.sin((south * Math.PI) / 180);
  const n = Math.sin((north * Math.PI) / 180);
  const lat = (Math.asin(s + rng() * (n - s)) * 180) / Math.PI;
  return { lat: Math.min(north, Math.max(south, lat)), lng: west + rng() * (east - west) };
}

export async function findLocation(
  filter: RegionFilter,
  lookup: PanoLookup,
  rng: Rng,
  opts: { maxAttempts?: number; countryOf?: CountryOf } = {},
): Promise<Location> {
  const { maxAttempts = 30, countryOf } = opts;
  const candidates = countriesFor(filter);
  for (let i = 0; i < maxAttempts; i++) {
    const country = pickWeighted(candidates, rng);
    let hit: Awaited<ReturnType<PanoLookup>> = null;
    try {
      hit = await lookup(randomPointIn(country.bbox, rng), SEARCH_RADIUS_M);
    } catch {
      hit = null;
    }
    if (!hit) continue;
    if (countryOf) {
      const actual = countryOf(hit.location);
      if (actual !== null && actual !== country.code) continue;
    }
    return { panoId: hit.panoId, location: hit.location, countryCode: country.code };
  }
  throw new NoCoverageError();
}
