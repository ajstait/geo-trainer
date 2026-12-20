import { describe, it, expect } from 'vitest';
import { COUNTRIES } from '../game/countries';
import { LESSONS, lessonById } from './content';
import { drawSvg } from './draw';

const codes = new Set(COUNTRIES.map((c) => c.code));

describe('lesson content', () => {
  it('has the seven starter lessons', () => {
    expect(LESSONS.map((l) => l.id)).toEqual(['bollards', 'signs', 'soil', 'crossings', 'barriers', 'poles', 'lines']);
    expect(lessonById('soil')?.title).toBe('Soil colour');
    expect(lessonById('nope')).toBeUndefined();
  });
  for (const lesson of LESSONS) {
    describe(lesson.id, () => {
      it('uses only known countries and unique ids', () => {
        const ids = lesson.variants.map((v) => v.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const v of lesson.variants) for (const c of v.countries) expect(codes.has(c), `${v.id}: ${c}`).toBe(true);
      });
      it('has at least 3 testable variants and valid pairs', () => {
        expect(lesson.variants.filter((v) => v.inTest !== false).length).toBeGreaterThanOrEqual(3);
        for (const p of lesson.pairs) {
          expect(ids(lesson)).toContain(p.a);
          expect(ids(lesson)).toContain(p.b);
        }
      });
      it('draws every variant with its colours', () => {
        for (const v of lesson.variants) {
          const svg = drawSvg(v.drawing);
          expect(svg.startsWith('<svg')).toBe(true);
          for (const colour of JSON.stringify(v.drawing).match(/#[0-9a-f]{6}/g) ?? []) expect(svg, `${v.id} ${colour}`).toContain(colour);
        }
      });
    });
  }
});

const ids = (l: (typeof LESSONS)[number]) => l.variants.map((v) => v.id);
