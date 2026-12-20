import { describe, it, expect } from 'vitest';
import { loadBorders } from './borders';

describe('countryAt', () => {
  it('locates points by country code', async () => {
    const countryAt = await loadBorders();
    expect(countryAt({ lat: 48.8566, lng: 2.3522 })).toBe('FR');
    expect(countryAt({ lat: 46.2044, lng: 6.1432 })).toBe('CH');
    expect(countryAt({ lat: -33.87, lng: 151.21 })).toBe('AU');
    expect(countryAt({ lat: 0, lng: -30 })).toBeNull();
  });
});
