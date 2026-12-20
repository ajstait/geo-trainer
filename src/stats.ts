import { load, save, type GameRecord } from './storage';

export type DrillStats = Record<string, Record<string, { right: number; wrong: number }>>;

export function getDrillStats(): DrillStats {
  const s = load<DrillStats>('drillstats', {});
  return s && typeof s === 'object' ? s : {};
}

export function recordDrill(category: string, country: string, correct: boolean): void {
  const s = getDrillStats();
  const cat = (s[category] ??= {});
  const c = (cat[country] ??= { right: 0, wrong: 0 });
  if (correct) c.right++;
  else c.wrong++;
  save('drillstats', s);
}

export function accuracy(byCountry: Record<string, { right: number; wrong: number }> = {}): { right: number; total: number } {
  return Object.values(byCountry).reduce((a, c) => ({ right: a.right + c.right, total: a.total + c.right + c.wrong }), { right: 0, total: 0 });
}

export function gameSummary(games: GameRecord[]): { played: number; average: number; best: number } {
  if (!games.length) return { played: 0, average: 0, best: 0 };
  const totals = games.map((g) => g.total);
  return { played: games.length, average: Math.round(totals.reduce((a, b) => a + b, 0) / games.length), best: Math.max(...totals) };
}

export type CountryPerf = { code: string; rounds: number; avgScore: number; avgKm: number | null };

/** Countries by average round score, worst first. avgKm only counts rounds with a guess. */
export function worstCountries(games: GameRecord[], n = 5): CountryPerf[] {
  const acc = new Map<string, { rounds: number; score: number; km: number; guessed: number }>();
  for (const r of games.flatMap((g) => g.rounds)) {
    const a = acc.get(r.countryCode) ?? { rounds: 0, score: 0, km: 0, guessed: 0 };
    a.rounds++;
    a.score += r.score;
    if (r.distanceKm !== null) { a.km += r.distanceKm; a.guessed++; }
    acc.set(r.countryCode, a);
  }
  return [...acc.entries()]
    .map(([code, a]) => ({ code, rounds: a.rounds, avgScore: Math.round(a.score / a.rounds), avgKm: a.guessed ? a.km / a.guessed : null }))
    .sort((x, y) => x.avgScore - y.avgScore)
    .slice(0, n);
}
