import { haversineKm, type LatLng } from '../geo/distance';
import type { RoundResult } from '../storage';
import { scoreRound } from './scoring';

export const ROUNDS_PER_GAME = 5;

export function finishRound(
  loc: { truth: LatLng; countryCode: string; panoId: string },
  guess: LatLng | null,
  seconds: number,
): RoundResult {
  const distanceKm = guess ? haversineKm(guess, loc.truth) : null;
  return { truth: loc.truth, guess, countryCode: loc.countryCode, panoId: loc.panoId, distanceKm, seconds, score: scoreRound(distanceKm, seconds) };
}
