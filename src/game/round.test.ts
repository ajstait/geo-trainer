import { describe, it, expect } from 'vitest';
import { finishRound, ROUNDS_PER_GAME } from './round';

describe('finishRound', () => {
  const truth = { lat: 48.8566, lng: 2.3522 };
  it('scores a guess', () => {
    const r = finishRound({ truth, countryCode: 'FR', panoId: 'p' }, { lat: 51.5074, lng: -0.1278 }, 200);
    expect(Math.round(r.distanceKm!)).toBe(344);
    expect(r.score).toBe(Math.round(5000 * Math.exp(-r.distanceKm! / 2000)));
    expect(r.panoId).toBe('p');
  });
  it('no pin when time runs out scores 0 with null distance', () => {
    const r = finishRound({ truth, countryCode: 'FR', panoId: 'p' }, null, 120);
    expect(r).toMatchObject({ guess: null, distanceKm: null, score: 0, seconds: 120 });
  });
  it('a game has 5 rounds', () => expect(ROUNDS_PER_GAME).toBe(5));
});
