import type { Country } from '../game/countries';
import { randomPointIn } from '../game/sampler';
import type { LatLng } from '../geo/distance';
import type { ClueItem } from './packs';

const API = 'https://graph.mapillary.com';
const HALF_BOX_DEG = 0.05; // Mapillary only answers small boxes
export const MAPILLARY_ATTRIBUTION = '© Mapillary contributors, CC BY-SA';

export const mapillaryToken = (): string => (import.meta.env.VITE_MAPILLARY_TOKEN ?? '').trim();

type Fetch = (url: string) => Promise<Response>;
type Feature = { id: string; object_value?: string; images?: { data?: { id: string }[] } };

const num = (x: number) => String(parseFloat(x.toFixed(4)));

async function getJson<T>(fetchFn: Fetch, url: string): Promise<T> {
  const res = await fetchFn(url);
  if (res.status === 401 || res.status === 403) throw new Error('Mapillary token rejected');
  if (!res.ok) throw new Error(`Mapillary request failed (${res.status})`);
  return res.json() as Promise<T>;
}

/** "warning--curve-left--g1" → "warning: curve left" */
const describeSign = (v = '') => {
  const [kind, name] = v.split('--');
  return name ? `${kind}: ${name.replace(/-/g, ' ')}` : v;
};

/** Traffic-sign photos from Mapillary near road points in a country. */
export async function mapillarySignItems(
  country: Country,
  token: string,
  opts: { fetchFn?: Fetch; limit?: number; tries?: number; seed?: () => Promise<LatLng> } = {},
): Promise<ClueItem[]> {
  const { fetchFn = (u) => fetch(u), limit = 20, tries = 6 } = opts;
  const seed = opts.seed ?? (async () => randomPointIn(country.bbox, Math.random));
  const items: ClueItem[] = [];
  const seen = new Set<string>();
  for (let t = 0; t < tries && items.length < limit; t++) {
    const p = await seed();
    const bbox = [p.lng - HALF_BOX_DEG, p.lat - HALF_BOX_DEG, p.lng + HALF_BOX_DEG, p.lat + HALF_BOX_DEG].map(num).join(',');
    const q = new URLSearchParams({ access_token: token, fields: 'id,object_value,images', layers: 'trafficsigns', bbox, limit: String(limit * 2) });
    const { data = [] } = await getJson<{ data?: Feature[] }>(fetchFn, `${API}/map_features?${q}`);
    for (const f of data) {
      if (items.length >= limit) break;
      const imageId = f.images?.data?.[0]?.id;
      if (!imageId || seen.has(f.id)) continue;
      seen.add(f.id);
      const img = await getJson<{ thumb_1024_url?: string }>(fetchFn, `${API}/${imageId}?access_token=${encodeURIComponent(token)}&fields=thumb_1024_url`);
      if (!img.thumb_1024_url) continue;
      items.push({
        id: `mly:${f.id}`,
        country: country.code,
        note: `Sign type: ${describeSign(f.object_value)}`,
        source: { type: 'image', url: img.thumb_1024_url, attribution: MAPILLARY_ATTRIBUTION },
      });
    }
  }
  return items;
}
