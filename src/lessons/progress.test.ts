import { describe, it, expect, beforeEach } from 'vitest';
import { getProgress, markSeen, recordTest } from './progress';
import { saveMyClueOnce, myCluesPack } from '../training/myclues';
import { validatePack } from '../training/packs';

beforeEach(() => localStorage.clear());

describe('lesson progress', () => {
  it('starts empty', () => expect(getProgress('bollards')).toEqual({ seen: [], best: null, total: 8 }));
  it('records seen cards once each', () => {
    markSeen('bollards', 'fr');
    markSeen('bollards', 'fr');
    markSeen('bollards', 'de');
    expect(getProgress('bollards').seen).toEqual(['fr', 'de']);
  });
  it('keeps the best test score', () => {
    recordTest('signs', 5, 8);
    recordTest('signs', 3, 8);
    expect(getProgress('signs')).toMatchObject({ best: 5, total: 8 });
  });
});

describe('drawing clues in the notebook', () => {
  const clue = { category: 'Bollards', country: 'FR', note: 'Red band', source: { type: 'drawing' as const, lessonId: 'bollards', variantId: 'fr' } };
  it('saves a missed drawing only once', () => {
    saveMyClueOnce(clue);
    saveMyClueOnce(clue);
    expect(myCluesPack('Bollards').items).toHaveLength(1);
  });
  it('validates drawing sources alongside old ones', () => {
    const pack = { id: 'x', category: 'Bollards', items: [
      { id: '1', country: 'FR', note: '', source: { type: 'drawing', lessonId: 'bollards', variantId: 'fr' } },
      { id: '2', country: 'DE', note: '', source: { type: 'pano', panoId: 'p', heading: 0, pitch: 0, zoom: 1 } },
    ] };
    expect(validatePack(pack).items).toHaveLength(2);
  });
});
