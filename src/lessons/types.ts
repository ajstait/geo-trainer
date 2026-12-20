export type Drawing =
  | { kind: 'bollard'; body: string; cap?: string; band?: { color: string; at: 'top' | 'diagonal' }; reflector?: { color: string; shape: 'rect' | 'round' | 'strip' } }
  | { kind: 'sign'; shape: 'triangle' | 'diamond' | 'invtriangle'; fill: string; border: string; symbol?: string; symbolColor?: string }
  | { kind: 'soil'; soil: string; ground: string; rocks?: boolean }
  | { kind: 'crossing'; road: string; stripes: string[]; style: 'zebra' | 'lines'; beacons?: boolean; zigzag?: string }
  | { kind: 'barrier'; style: 'wbeam' | 'cable' | 'underrail'; color: string; post: string }
  | { kind: 'pole'; style: 'holed' | 'wood' | 'striped' | 'tangle'; color: string }
  | { kind: 'roadlines'; road: string; centre: { color: string; dashed: boolean; double?: boolean }; edge?: { color: string; dashed: boolean } };

export type Confidence = 'solid' | 'check';

export type Variant = {
  id: string;
  name: string;
  countries: string[];
  tip: string;
  confidence: Confidence;
  drawing: Drawing;
  /** false for the "default look" that tells you little; shown in the lesson, left out of tests. */
  inTest?: boolean;
  /** Variants that look the same at a glance: their countries are never offered as wrong answers. */
  lookAlikes?: string[];
};

export type Pair = { a: string; b: string; note: string };

export type Lesson = {
  id: string;
  title: string;
  category: string; // notebook category for saved mistakes
  why: string;
  where: string;
  variants: Variant[];
  pairs: Pair[];
};
