import { describe, it, expect, beforeEach } from 'vitest';
import { mulberry32 } from '../game/rng';
import { validatePack, type ClueItem } from './packs';
import { makeChoices } from './choices';
import { nextItem, recordAnswer, type LeitnerState } from './leitner';
import { saveMyClue, myCluesPack } from './myclues';

const item = (id: string, country = 'FR'): ClueItem => ({
  id, country, note: '', source: { type: 'pano', panoId: 'p' + id, heading: 0, pitch: 0, zoom: 1 },
});

describe('validatePack', () => {
  it('accepts a valid pack', () => {
    const p = { id: 'x', category: 'Bollards', items: [item('1'), { id: '2', country: 'DE', note: 'n', source: { type: 'image', url: 'https://a/b.jpg', attribution: 'A' } }] };
    expect(validatePack(p).items).toHaveLength(2);
  });
  it('rejects an item without a country, naming its index', () => {
    const bad = { id: 'x', category: 'Bollards', items: [{ id: '1', note: '', source: { type: 'pano', panoId: 'p', heading: 0, pitch: 0, zoom: 1 } }] };
    expect(() => validatePack(bad)).toThrow(/items\[0\]/);
  });
});

describe('makeChoices', () => {
  it('fills from the full country list when the deck has one country', () => {
    const c = makeChoices('FR', ['FR'], mulberry32(1));
    expect(c).toHaveLength(4);
    expect(new Set(c).size).toBe(4);
    expect(c.filter((x) => x === 'FR')).toHaveLength(1);
  });
  it('draws distractors from the deck when it is big enough', () => {
    const deck = ['FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'CH', 'AT', 'PL'];
    for (let s = 0; s < 20; s++) {
      const c = makeChoices('FR', deck, mulberry32(s));
      expect(c.every((x) => deck.includes(x))).toBe(true);
      expect(c).toContain('FR');
    }
  });
});

describe('leitner', () => {
  it('moves up a box on correct and schedules further out', () => {
    let s: LeitnerState = {};
    s = recordAnswer(s, 'a', true, 0);
    expect(s.a).toEqual({ box: 2, due: 2 });
    s = recordAnswer(s, 'a', true, 2);
    expect(s.a).toEqual({ box: 3, due: 6 });
  });
  it('caps at box 5', () => {
    let s: LeitnerState = { a: { box: 5, due: 0 } };
    s = recordAnswer(s, 'a', true, 10);
    expect(s.a).toEqual({ box: 5, due: 26 });
  });
  it('resets to box 1 on wrong', () => {
    const s = recordAnswer({ a: { box: 4, due: 0 } }, 'a', false, 5);
    expect(s.a).toEqual({ box: 1, due: 6 });
  });
  it('prefers unseen or due items over not-due ones', () => {
    const items = [item('a'), item('b')];
    const state: LeitnerState = { a: { box: 3, due: 10 } };
    for (let i = 0; i < 20; i++) expect(nextItem(items, state, 1, mulberry32(i)).id).toBe('b');
  });
  it('still returns something when nothing is due', () => {
    const items = [item('a')];
    expect(nextItem(items, { a: { box: 3, due: 10 } }, 1, mulberry32(1)).id).toBe('a');
  });
});

describe('my clues', () => {
  beforeEach(() => localStorage.clear());
  it('saves clues into per-category packs', () => {
    saveMyClue({ category: 'Bollards', country: 'NL', note: 'red top', source: { type: 'pano', panoId: 'x', heading: 1, pitch: 2, zoom: 1 } });
    const p = myCluesPack('Bollards');
    expect(p.id).toBe('my:Bollards');
    expect(p.items).toHaveLength(1);
    expect(p.items[0].country).toBe('NL');
    expect(myCluesPack('Lampposts').items).toHaveLength(0);
  });
});
