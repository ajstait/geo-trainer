import type { Rng } from '../game/rng';
import type { ClueItem } from './packs';

export type Box = 1 | 2 | 3 | 4 | 5;
export type LeitnerState = Record<string, { box: Box; due: number }>;

/** Sessions to wait after reaching box n (index n-1). */
const INTERVALS = [1, 2, 4, 8, 16];

export function recordAnswer(state: LeitnerState, itemId: string, correct: boolean, session: number): LeitnerState {
  const current = state[itemId]?.box ?? 1;
  const box = (correct ? Math.min(5, current + 1) : 1) as Box;
  return { ...state, [itemId]: { box, due: session + (correct ? INTERVALS[box - 1] : 1) } };
}

/** Picks a random unseen or due item; if none, the one due soonest. */
export function nextItem(items: ClueItem[], state: LeitnerState, session: number, rng: Rng): ClueItem {
  const ready = items.filter((i) => !state[i.id] || state[i.id].due <= session);
  if (ready.length) return ready[Math.floor(rng() * ready.length)];
  return [...items].sort((a, b) => state[a.id].due - state[b.id].due)[0];
}
