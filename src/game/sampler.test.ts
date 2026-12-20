import { describe, it, expect, vi } from 'vitest';
import { mulberry32 } from './rng';
import { countriesFor, pickWeighted, randomPointIn, findLocation, NoCoverageError, type PanoLookup } from './sampler';
import type { Country } from './countries';

const box = (s: number, w: number, n: number, e: number): Country['bbox'] => [s, w, n, e];

describe('randomPointIn', () => {
  it('stays inside the box', () => {
    const rng = mulberry32(1);
    for (let i = 0; i < 1000; i++) {
      const p = randomPointIn(box(10, 20, 30, 40), rng);
      expect(p.lat).toBeGreaterThanOrEqual(10);
      expect(p.lat).toBeLessThanOrEqual(30);
      expect(p.lng).toBeGreaterThanOrEqual(20);
      expect(p.lng).toBeLessThanOrEqual(40);
    }
  });
});

describe('pickWeighted', () => {
  it('respects weights', () => {
    const a = { code: 'A', weight: 1 } as Country;
    const b = { code: 'B', weight: 3 } as Country;
    const rng = mulberry32(42);
    let bs = 0;
    for (let i = 0; i < 10000; i++) if (pickWeighted([a, b], rng).code === 'B') bs++;
    expect(bs / 10000).toBeGreaterThan(0.7);
    expect(bs / 10000).toBeLessThan(0.8);
  });
});

describe('countriesFor', () => {
  it('filters a single country', () => {
    expect(countriesFor({ kind: 'country', code: 'JP' }).map((c) => c.code)).toEqual(['JP']);
  });
  it('filters a continent', () => {
    const cs = countriesFor({ kind: 'continent', continent: 'Oceania' });
    expect(cs.map((c) => c.code).sort()).toEqual(['AU', 'NZ']);
  });
  it('unknown country code falls back to world', () => {
    expect(countriesFor({ kind: 'country', code: 'ZZ' }).length).toBeGreaterThan(50);
  });
});

describe('findLocation', () => {
  const jp = { kind: 'country', code: 'JP' } as const;

  it('returns the first hit with the picked country and a 50 km radius', async () => {
    const lookup = vi.fn<PanoLookup>()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ panoId: 'p1', location: { lat: 35, lng: 139 } });
    const loc = await findLocation(jp, lookup, mulberry32(3));
    expect(loc).toEqual({ panoId: 'p1', location: { lat: 35, lng: 139 }, countryCode: 'JP' });
    expect(lookup).toHaveBeenCalledTimes(2);
    expect(lookup.mock.calls[0][1]).toBe(50000);
  });

  it('gives up with NoCoverageError after maxAttempts', async () => {
    const lookup = vi.fn<PanoLookup>().mockResolvedValue(null);
    await expect(findLocation(jp, lookup, mulberry32(3), { maxAttempts: 7 })).rejects.toBeInstanceOf(NoCoverageError);
    expect(lookup).toHaveBeenCalledTimes(7);
  });

  it('treats a throwing lookup as a miss', async () => {
    const lookup = vi.fn<PanoLookup>()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValueOnce({ panoId: 'p2', location: { lat: 35, lng: 139 } });
    expect((await findLocation(jp, lookup, mulberry32(3))).panoId).toBe('p2');
  });

  it('rejects panos that fall in another country', async () => {
    const lookup = vi.fn<PanoLookup>()
      .mockResolvedValueOnce({ panoId: 'kr', location: { lat: 37, lng: 127 } })
      .mockResolvedValueOnce({ panoId: 'jp', location: { lat: 35, lng: 139 } });
    const countryOf = (p: { lat: number; lng: number }) => (p.lng < 129 ? 'KR' : 'JP');
    expect((await findLocation(jp, lookup, mulberry32(3), { countryOf })).panoId).toBe('jp');
  });
});
