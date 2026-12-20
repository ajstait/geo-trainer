import { describe, it, expect } from 'vitest';
import { haversineKm } from './distance';

describe('haversineKm', () => {
  it('London to Paris is about 343.5 km', () => {
    expect(haversineKm({ lat: 51.5074, lng: -0.1278 }, { lat: 48.8566, lng: 2.3522 })).toSatisfy((d: number) => Math.abs(d - 343.5) < 1);
  });
  it('same point is 0', () => {
    expect(haversineKm({ lat: 10, lng: 20 }, { lat: 10, lng: 20 })).toBe(0);
  });
  it('handles the antimeridian', () => {
    const d = haversineKm({ lat: 0, lng: 179 }, { lat: 0, lng: -179 });
    expect(Math.abs(d - 222.4)).toBeLessThan(1);
  });
});
