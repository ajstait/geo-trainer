import { describe, it, expect } from 'vitest';
import { scoreRound } from './scoring';

describe('scoreRound', () => {
  it('gives full score within 150 m', () => expect(scoreRound(0.1, 500)).toBe(5000));
  it('decays with distance, no bonus when slow', () => expect(scoreRound(2000, 999)).toBe(1839));
  it('adds up to 20% for an instant guess', () => expect(scoreRound(2000, 0)).toBe(2207));
  it('bonus fades linearly over 120 s', () => expect(scoreRound(2000, 60)).toBe(2023));
  it('caps at 5000', () => expect(scoreRound(10, 0)).toBe(5000));
  it('no guess scores 0', () => expect(scoreRound(null, 5)).toBe(0));
  it('antipodal guess is near zero', () => expect(scoreRound(20000, 0)).toBeLessThan(10));
});
