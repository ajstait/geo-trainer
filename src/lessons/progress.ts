import { load, save } from '../storage';
import { TEST_LENGTH } from './quiz';

export type LessonProgress = { seen: string[]; best: number | null; total: number };
type All = Record<string, LessonProgress>;

const all = (): All => {
  const a = load<All>('lessons', {});
  return a && typeof a === 'object' ? a : {};
};

export function getProgress(id: string): LessonProgress {
  const p = all()[id];
  return { seen: Array.isArray(p?.seen) ? p.seen : [], best: typeof p?.best === 'number' ? p.best : null, total: p?.total ?? TEST_LENGTH };
}

function put(id: string, p: LessonProgress): void {
  save('lessons', { ...all(), [id]: p });
}

export function markSeen(id: string, variantId: string): void {
  const p = getProgress(id);
  if (!p.seen.includes(variantId)) put(id, { ...p, seen: [...p.seen, variantId] });
}

export function recordTest(id: string, score: number, total: number): void {
  const p = getProgress(id);
  put(id, { ...p, best: Math.max(score, p.best ?? 0), total });
}
