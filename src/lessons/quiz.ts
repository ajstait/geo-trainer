import { COUNTRIES } from '../game/countries';
import { shuffle, type Rng } from '../game/rng';
import type { Lesson, Variant } from './types';

export type Question =
  | { kind: 'country'; variant: Variant; answer: string; choices: string[] }
  | { kind: 'variant'; country: string; answer: string; choices: string[] };

export const TEST_LENGTH = 8;

const pick = <T>(items: T[], rng: Rng): T => items[Math.floor(rng() * items.length)];

function countryQuestion(lesson: Lesson, v: Variant, rng: Rng): Question {
  const answer = pick(v.countries, rng);
  const fromLesson = shuffle([...new Set(lesson.variants.filter((o) => o !== v).flatMap((o) => o.countries))], rng);
  const fromWorld = shuffle(COUNTRIES.map((c) => c.code), rng);
  const banned = new Set([...v.countries, ...lesson.variants.filter((o) => v.lookAlikes?.includes(o.id)).flatMap((o) => o.countries)]);
  const distractors = [...new Set([...fromLesson, ...fromWorld])].filter((c) => !banned.has(c)).slice(0, 3);
  return { kind: 'country', variant: v, answer, choices: shuffle([answer, ...distractors], rng) };
}

function variantQuestion(lesson: Lesson, v: Variant, rng: Rng): Question | null {
  const country = pick(v.countries, rng);
  const others = shuffle(lesson.variants.filter((o) => o !== v && !o.countries.includes(country)), rng).slice(0, 3);
  if (others.length < 3) return null;
  return { kind: 'variant', country, answer: v.id, choices: shuffle([v.id, ...others.map((o) => o.id)], rng) };
}

/** Mixed test: "which country is this?" and "which one is <country>?", cycling through every testable variant. */
export function buildTest(lesson: Lesson, rng: Rng, n = TEST_LENGTH): Question[] {
  const testable = lesson.variants.filter((v) => v.inTest !== false);
  const order = shuffle(testable, rng);
  return Array.from({ length: n }, (_, i) => {
    const v = order[i % order.length];
    return (i % 2 === 1 && variantQuestion(lesson, v, rng)) || countryQuestion(lesson, v, rng);
  });
}
