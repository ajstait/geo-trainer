import { describe, it, expect, beforeEach } from 'vitest';
import { recordDrill, getDrillStats, worstCountries, gameSummary } from './stats';
import type { GameRecord, RoundResult } from './storage';

beforeEach(() => localStorage.clear());

const round = (countryCode: string, distanceKm: number | null, score: number): RoundResult =>
  ({ truth: { lat: 0, lng: 0 }, guess: null, countryCode, distanceKm, seconds: 10, score, panoId: 'p' });

describe('drill stats', () => {
  it('counts right and wrong per category and country', () => {
    recordDrill('Bollards', 'FR', true);
    recordDrill('Bollards', 'FR', false);
    recordDrill('Bollards', 'DE', true);
    expect(getDrillStats().Bollards).toEqual({ FR: { right: 1, wrong: 1 }, DE: { right: 1, wrong: 0 } });
  });
});

describe('game stats', () => {
  const games: GameRecord[] = [
    { at: 1, total: 9000, rounds: [round('FR', 100, 4000), round('BR', 3000, 1000), round('BR', null, 0)] },
    { at: 2, total: 12000, rounds: [round('FR', 300, 3000), round('JP', 50, 4900)] },
  ];
  it('summarises games', () => {
    expect(gameSummary(games)).toEqual({ played: 2, average: 10500, best: 12000 });
    expect(gameSummary([])).toEqual({ played: 0, average: 0, best: 0 });
  });
  it('ranks countries by average round score, worst first, counting missed guesses', () => {
    const w = worstCountries(games, 2);
    expect(w.map((x) => x.code)).toEqual(['BR', 'FR']);
    expect(w[0]).toMatchObject({ rounds: 2, avgScore: 500, avgKm: 3000 });
  });
});
