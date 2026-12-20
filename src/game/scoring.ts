export const MAX_ROUND_SCORE = 5000;
const FULL_SCORE_KM = 0.15;
const DECAY_KM = 2000;
const MAX_TIME_BONUS = 0.2;
const BONUS_WINDOW_S = 120;

/** Score for one round. `distanceKm` null means no guess was made. */
export function scoreRound(distanceKm: number | null, seconds: number): number {
  if (distanceKm === null) return 0;
  const base = distanceKm <= FULL_SCORE_KM ? MAX_ROUND_SCORE : MAX_ROUND_SCORE * Math.exp(-distanceKm / DECAY_KM);
  const multiplier = 1 + MAX_TIME_BONUS * Math.max(0, 1 - seconds / BONUS_WINDOW_S);
  return Math.round(Math.min(MAX_ROUND_SCORE, base * multiplier));
}
