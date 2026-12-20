import { findLocation, type CountryOf, type Location, type RegionFilter } from '../game/sampler';
import { loadBorders } from '../geo/borders';
import { googlePanoLookup, loadMaps, type Maps } from './google';

export type GameContext = { maps: Maps; next: (region: RegionFilter) => Promise<Location>; countryOf: CountryOf };

let ctx: Promise<GameContext> | null = null;

/** Loads Google Maps and the border data once, and gives a location finder. */
export function getContext(): Promise<GameContext> {
  ctx ??= Promise.all([loadMaps(), loadBorders()]).then(([maps, countryOf]) => {
    const lookup = googlePanoLookup(maps);
    return { maps, countryOf, next: (region) => findLocation(region, lookup, Math.random, { countryOf }) };
  });
  ctx.catch(() => (ctx = null)); // allow a retry after failure
  return ctx;
}
