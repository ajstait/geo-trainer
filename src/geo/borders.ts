import { geoContains, geoBounds } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Feature, Geometry } from 'geojson';
import type { Topology, GeometryCollection } from 'topojson-specification';
import { COUNTRIES } from '../game/countries';
import type { LatLng } from './distance';

type Entry = { code: string; feature: Feature<Geometry>; bounds: [[number, number], [number, number]] };

let cached: Promise<(p: LatLng) => string | null> | null = null;

/**
 * Loads country outlines (lazily, ~750 KB) and returns a lookup:
 * alpha-2 code for countries in our table, `other:<id>` for the rest, null at sea.
 */
export function loadBorders(): Promise<(p: LatLng) => string | null> {
  cached ??= import('world-atlas/countries-50m.json').then((mod) => {
    const topo = (mod.default ?? mod) as unknown as Topology<{ countries: GeometryCollection }>;
    const numericToCode = new Map(COUNTRIES.map((c) => [c.numeric, c.code]));
    const fc = feature(topo, topo.objects.countries);
    const entries: Entry[] = fc.features.map((f) => ({
      code: numericToCode.get(String(f.id)) ?? `other:${f.id}`,
      feature: f,
      bounds: geoBounds(f),
    }));
    return (p: LatLng) => {
      const pt: [number, number] = [p.lng, p.lat];
      for (const e of entries) {
        const [[w, s], [east, n]] = e.bounds;
        const inLng = w <= east ? p.lng >= w && p.lng <= east : p.lng >= w || p.lng <= east;
        if (p.lat < s || p.lat > n || !inLng) continue;
        if (geoContains(e.feature, pt)) return e.code;
      }
      return null;
    };
  });
  return cached;
}
