export type ClueSource =
  | { type: 'pano'; panoId: string; heading: number; pitch: number; zoom: number }
  | { type: 'image'; url: string; attribution: string }
  | { type: 'drawing'; lessonId: string; variantId: string };

export type ClueItem = { id: string; country: string; source: ClueSource; note: string };
export type CluePack = { id: string; category: string; items: ClueItem[] };

export const CATEGORIES = [
  'Road signs', 'Motorway signs', 'Bollards', 'Crash barriers', 'Zebra crossings', 'Road markings',
  'Utility poles', 'Lampposts', 'Soil colour', 'Licence plates', 'Scenery', 'Other',
] as const;
export type Category = (typeof CATEGORIES)[number];

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const isStr = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

function validSource(s: unknown): s is ClueSource {
  if (!isObj(s)) return false;
  if (s.type === 'pano') return isStr(s.panoId) && isNum(s.heading) && isNum(s.pitch) && isNum(s.zoom);
  if (s.type === 'image') return isStr(s.url) && typeof s.attribution === 'string';
  if (s.type === 'drawing') return isStr(s.lessonId) && isStr(s.variantId);
  return false;
}

/** Checks untrusted data (e.g. an imported JSON file) and returns it typed, or throws. */
export function validatePack(x: unknown): CluePack {
  if (!isObj(x) || !isStr(x.id) || !isStr(x.category) || !Array.isArray(x.items)) {
    throw new Error('Pack needs id, category and items');
  }
  x.items.forEach((it: unknown, i: number) => {
    if (!isObj(it) || !isStr(it.id) || !isStr(it.country) || typeof it.note !== 'string' || !validSource(it.source)) {
      throw new Error(`Invalid clue at items[${i}]`);
    }
  });
  return x as unknown as CluePack;
}
