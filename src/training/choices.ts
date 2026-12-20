import { COUNTRIES } from '../game/countries';
import { shuffle, type Rng } from '../game/rng';

/** Four distinct country codes including `correct`, shuffled. Distractors come from the deck first. */
export function makeChoices(correct: string, deckCountries: string[], rng: Rng): string[] {
  const fromDeck = shuffle([...new Set(deckCountries)].filter((c) => c !== correct), rng);
  const others = shuffle(COUNTRIES.map((c) => c.code).filter((c) => c !== correct && !fromDeck.includes(c)), rng);
  return shuffle([correct, ...[...fromDeck, ...others].slice(0, 3)], rng);
}
