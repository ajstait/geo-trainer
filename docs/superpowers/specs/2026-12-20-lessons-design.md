# Lessons (guided course) — Design

## Intent
A guided course inside the Training ground: one lesson per clue type (bollards, road signs, soil colour, zebra crossings, crash barriers, utility poles, road lines). Each teaches what to look for, shows how countries differ, then tests. Like a bird-spotting field guide, it teaches with **drawings** first; real photos (Mapillary) come later as an add-on.

## Goals
- Lesson flow: What to look for → country cards (drawing, countries, tip) → spot the difference (confusable pairs) → 8-question test.
- Progress per lesson: learned (all cards seen), best test score.
- Test mistakes are saved into the notebook (as drawing clues) for spaced-repetition drills.
- Each fact carries a confidence flag: "solid" or "worth double-checking"; content lives in one data file the owner can edit.

## Non-goals
- Live hints during play (would need paid image recognition).
- Mapillary photos in lessons (later, by the owner's request).
- Exhaustive country coverage; starter set of well-known clues.

## Anti-goals
- Stating uncertain clues as fact.
- Copyrighted or scraped images.

## Approaches considered
1. **Parametric SVG drawings from data (chosen).** Each variant describes its look (`{ kind: 'bollard', body, band, reflector }`); a renderer draws it. Consistent, editable, adding a variant is data only.
2. Hand-drawn SVG files per variant. More artistic freedom, but every addition needs drawing work.
3. Photos from the web. Licensing and accuracy can't be checked here.

## Design
- `src/lessons/types.ts`: `Lesson { id, title, category, why, where, variants, pairs }`, `Variant { id, name, countries, tip, confidence, drawing }`, `Pair { a, b, note }`, `Drawing` (discriminated union per kind).
- `src/lessons/content.ts`: 7 lessons, 4–7 variants each.
- `src/lessons/draw.ts`: `drawSvg(d: Drawing): string` — one renderer per kind, consistent field-guide plate style (pale card, ink outlines, flat colour).
- `src/lessons/quiz.ts`: `buildTest(lesson, rng, n = 8): Question[]` — two question types: *which country?* (drawing → 4 countries, exactly one correct, distractors drawn from other variants' countries not in this one) and *which one is X?* (country → 4 drawings, exactly one correct).
- `src/lessons/progress.ts`: per-lesson `{ seen: string[], best, total }`.
- Notebook: new clue source `{ type: 'drawing', lessonId, variantId }`; drills render it.
- UI: "Lessons" row at the top of Training ground (a tile per lesson with progress), `#/lesson/:id` step-through, keyboard ← → to move between cards.
- Categories gain "Crash barriers", "Zebra crossings" and "Soil colour".

## Left to the builder
Exact drawings' proportions, which variants go first, copy wording (co-driver voice, British spelling).
