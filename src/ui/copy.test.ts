import { describe, it, expect } from 'vitest';
import { verdict, tripVerdict } from './copy';

describe('verdict', () => {
  it('names each score band', () => {
    expect(verdict(5000, true)).toBe('Bang on.');
    expect(verdict(4200, true)).toBe('Practically local.');
    expect(verdict(3000, true)).toBe('Right neighbourhood, roughly.');
    expect(verdict(1200, true)).toBe('Same part of the world, at least.');
    expect(verdict(40, true)).toBe('Took the scenic route.');
    expect(verdict(0, false)).toBe("Time's up. No pin dropped.");
  });
  it('sums up a trip', () => {
    expect(tripVerdict(24000)).toBe('Human sat-nav.');
    expect(tripVerdict(3000)).toBe('Every journey starts somewhere.');
  });
});
