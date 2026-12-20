import type { LatLng } from './geo/distance';
import type { RegionFilter } from './game/sampler';

const PREFIX = 'geotrainer:';

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: progress just isn't saved.
  }
}

export type TimerSec = 0 | 60 | 120 | 300;
export type Settings = { region: RegionFilter; allowMove: boolean; timerSec: TimerSec };
export const DEFAULT_SETTINGS: Settings = { region: { kind: 'world' }, allowMove: true, timerSec: 0 };

export function getSettings(): Settings {
  const s = load<Partial<Settings>>('settings', {});
  return { ...DEFAULT_SETTINGS, ...(s && typeof s === 'object' ? s : {}) };
}

export type RoundResult = {
  truth: LatLng;
  guess: LatLng | null;
  countryCode: string;
  distanceKm: number | null;
  seconds: number;
  score: number;
  panoId: string;
};
export type GameRecord = { at: number; rounds: RoundResult[]; total: number };

const MAX_GAMES = 200;

export function getGames(): GameRecord[] {
  const g = load<GameRecord[]>('games', []);
  return Array.isArray(g) ? g : [];
}

export function addGame(g: GameRecord): void {
  save('games', [...getGames(), g].slice(-MAX_GAMES));
}
