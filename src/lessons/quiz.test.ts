import { describe, it, expect } from 'vitest';
import { mulberry32 } from '../game/rng';
import { LESSONS } from './content';
import { buildTest } from './quiz';
import type { Lesson } from './types';

describe('buildTest', () => {
  for (const lesson of LESSONS) {
    it(`${lesson.id}: 8 well-formed questions across seeds`, () => {
      for (let seed = 0; seed < 30; seed++) {
        const qs = buildTest(lesson, mulberry32(seed));
        expect(qs).toHaveLength(8);
        for (const q of qs) {
          expect(q.choices).toHaveLength(4);
          expect(new Set(q.choices).size).toBe(4);
          expect(q.choices.filter((c) => c === q.answer)).toHaveLength(1);
          if (q.kind === 'country') {
            expect(q.variant.countries).toContain(q.answer);
            for (const c of q.choices) if (c !== q.answer) expect(q.variant.countries).not.toContain(c);
            expect(q.variant.inTest).not.toBe(false);
          } else {
            const holders = lesson.variants.filter((v) => q.choices.includes(v.id) && v.countries.includes(q.country));
            expect(holders.map((v) => v.id)).toEqual([q.answer]);
          }
        }
      }
    });
  }

  it('fills country choices from the full list when the lesson has few countries', () => {
    const tiny: Lesson = { id: 't', title: 'T', category: 'Other', why: '', where: '', pairs: [], variants: ['A', 'B', 'C'].map((n, i) => ({
      id: n, name: n, countries: [['JP', 'FR', 'DE'][i]], tip: '', confidence: 'solid' as const, drawing: { kind: 'soil' as const, soil: '#000000', ground: '#111111' } })) };
    const qs = buildTest(tiny, mulberry32(1));
    expect(qs.every((q) => q.choices.length === 4)).toBe(true);
  });
});

describe('look-alikes', () => {
  it('never offers a look-alike variant\'s country as a wrong answer', () => {
    const signs = LESSONS.find((l) => l.id === 'signs')!;
    const diamond = signs.variants.find((v) => v.id === 'diamond')!;
    expect(diamond.lookAlikes).toContain('jp-diamond');
    for (let seed = 0; seed < 200; seed++) {
      for (const q of buildTest(signs, mulberry32(seed))) {
        if (q.kind === 'country' && q.variant.id === 'diamond') expect(q.choices).not.toContain('JP');
        if (q.kind === 'country' && q.variant.id === 'jp-diamond') expect(q.choices).not.toContain('US');
      }
    }
  });
});
