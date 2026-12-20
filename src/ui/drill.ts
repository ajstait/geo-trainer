import { countriesFor, type RegionFilter } from '../game/sampler';
import { COUNTRIES, countryByCode, countryName, type Continent } from '../game/countries';
import { shuffle } from '../game/rng';
import { getContext } from '../maps/context';
import { apiKey, type Maps } from '../maps/google';
import { recordDrill } from '../stats';
import { load, save } from '../storage';
import { makeChoices } from '../training/choices';
import { nextItem, recordAnswer, type LeitnerState } from '../training/leitner';
import { mapillarySignItems, mapillaryToken } from '../training/mapillary';
import { myCluesPack } from '../training/myclues';
import type { ClueItem } from '../training/packs';
import { renderClue } from './clue';
import { el } from './dom';
import { regionLabel, valueToRegion } from './regions';
import { errorOverlay, loadingOverlay } from './states';
import { shell } from './shell';

const CARDS_PER_SESSION = 10;

type Question = { item: ClueItem; choices: string[]; allowMove: boolean };
type Deck = {
  title: string;
  statsCategory: string;
  maps: Maps | null;
  next: () => Promise<Question>;
  answered?: (item: ClueItem, correct: boolean) => void;
};

/** Country quiz: live random pano in a region. */
async function quizDeck(region: RegionFilter): Promise<Deck> {
  const ctx = await getContext();
  const deckCountries = countriesFor(region).map((c) => c.code);
  return {
    title: `Country quiz: ${regionLabel(region)}`,
    statsCategory: 'Country quiz',
    maps: ctx.maps,
    next: async () => {
      const loc = await ctx.next(region);
      const item: ClueItem = { id: loc.panoId, country: loc.countryCode, note: '', source: { type: 'pano', panoId: loc.panoId, heading: Math.random() * 360, pitch: 0, zoom: 0 } };
      return { item, choices: makeChoices(loc.countryCode, deckCountries, Math.random), allowMove: true };
    },
  };
}

/** Personal clues for one category, with spaced repetition. */
async function myDeck(category: string): Promise<Deck> {
  const pack = myCluesPack(category);
  if (!pack.items.length) throw new Error(`Nothing in your ${category} notebook yet. When you spot one in a game or the sandbox, press Save clue.`);
  const maps = pack.items.some((i) => i.source.type === 'pano') && apiKey() ? (await getContext()).maps : null;
  const key = `leitner:${pack.id}`;
  const session = load<number>(`session:${pack.id}`, 0) + 1;
  save(`session:${pack.id}`, session);
  let state = load<LeitnerState>(key, {});
  const deckCountries = pack.items.map((i) => i.country);
  let last: string | null = null;
  return {
    title: `Your ${category.toLowerCase()}`,
    statsCategory: category,
    maps,
    next: async () => {
      const pool = pack.items.length > 1 ? pack.items.filter((i) => i.id !== last) : pack.items;
      const item = nextItem(pool, state, session, Math.random);
      last = item.id;
      return { item, choices: makeChoices(item.country, deckCountries, Math.random), allowMove: false };
    },
    answered: (item, correct) => {
      state = recordAnswer(state, item.id, correct, session);
      save(key, state);
    },
  };
}

/** Road-sign photos from Mapillary across a continent. */
async function mapillaryDeck(continent: Continent): Promise<Deck> {
  const token = mapillaryToken();
  if (!token) throw new Error('Sign photos come from Mapillary. Add VITE_MAPILLARY_TOKEN to .env.local and restart.');
  const ctx = apiKey() ? await getContext().catch(() => null) : null;
  const countries = shuffle(COUNTRIES.filter((c) => c.continent === continent), Math.random).slice(0, 5);
  const batches = await Promise.all(countries.map((c) =>
    mapillarySignItems(c, token, {
      limit: 4,
      seed: ctx ? () => ctx.next({ kind: 'country', code: c.code }).then((l) => l.location) : undefined,
    }).catch((e: Error) => { if (e.message.includes('token')) throw e; return []; })));
  const items = shuffle(batches.flat(), Math.random);
  if (!items.length) throw new Error('Mapillary had no sign photos near the roads it checked. Try again, or another continent.');
  const deckCountries = COUNTRIES.filter((c) => c.continent === continent).map((c) => c.code);
  let i = 0;
  return {
    title: `Real road signs: ${continent}`,
    statsCategory: 'Road signs (Mapillary)',
    maps: null,
    next: async () => {
      const item = items[i++ % items.length];
      return { item, choices: makeChoices(item.country, deckCountries, Math.random), allowMove: false };
    },
  };
}

export function drillView(root: HTMLElement, [kind, arg]: string[]): () => void {
  let alive = true;
  const page = shell(root);
  const host = el('div', { style: 'position:relative;min-height:60vh' });
  page.replaceWith(host);

  const build = (): Promise<Deck> =>
    kind === 'quiz' ? quizDeck(valueToRegion(arg))
    : kind === 'my' ? myDeck(arg)
    : kind === 'mly' ? mapillaryDeck(arg as Continent)
    : Promise.reject(new Error('Unknown drill'));

  const start = () => {
    host.replaceChildren(loadingOverlay(kind === 'mly' ? 'Collecting sign photos…' : 'Shuffling the cards…'));
    build().then((deck) => alive && run(deck), (err) => alive && host.replaceChildren(errorOverlay(err, start)));
  };

  const run = (deck: Deck) => {
    let card = 0;
    let right = 0;
    const marks: ('right' | 'wrong' | undefined)[] = [];
    const progress = () => el('div', { class: 'progress', 'aria-label': `${right} right so far` },
      ...Array.from({ length: CARDS_PER_SESSION }, (_, i) => el('i', { class: marks[i] })));
    const clue = el('div', { class: 'clue' });
    const side = el('div', { class: 'side' });
    host.replaceChildren(el('div', { class: 'drill' }, clue, side));

    const ask = async () => {
      card++;
      side.replaceChildren(el('h2', {}, deck.title), progress(), el('div', { class: 'road-loader', 'aria-hidden': 'true' }));
      let q: Question;
      try {
        q = await deck.next();
      } catch (err) {
        if (alive) host.replaceChildren(errorOverlay(err, start));
        return;
      }
      if (!alive) return;
      renderClue(clue, q.item.source, deck.maps, q.allowMove);
      const feedback = el('div');
      const buttons = q.choices.map((code) => el('button', { class: 'btn choice', onclick: () => answer(code) }, countryName(code)));
      side.replaceChildren(
        el('h2', {}, deck.title),
        progress(),
        el('p', {}, q.allowMove ? 'Have a wander. Which country is this?' : 'Which country is this?'),
        el('div', { class: 'choices' }, ...buttons),
        feedback,
      );
      const answer = (code: string) => {
        const correct = code === q.item.country;
        if (correct) right++;
        marks.push(correct ? 'right' : 'wrong');
        side.querySelector('.progress')?.replaceWith(progress());
        buttons.forEach((b, i) => {
          b.setAttribute('disabled', '');
          if (q.choices[i] === q.item.country) b.classList.add('right');
          else if (q.choices[i] === code) b.classList.add('wrong');
          else b.classList.add('dim');
        });
        recordDrill(deck.statsCategory, q.item.country, correct);
        deck.answered?.(q.item, correct);
        const last = card >= CARDS_PER_SESSION;
        feedback.replaceChildren(el('div', { class: 'feedback' },
          el('strong', {}, correct ? 'Correct.' : `Not quite. It's ${countryByCode(q.item.country)?.name ?? q.item.country}.`),
          q.item.note ? el('span', { class: 'hand' }, q.item.note) : null,
        ), el('div', { class: 'row', style: 'margin-top:.6rem' },
          el('button', { class: 'btn btn-primary', onclick: () => (last ? finish() : ask()) }, last ? 'See how you did' : 'Next card'),
        ));
      };
    };

    const finish = () => {
      const line = right === CARDS_PER_SESSION ? 'Clean sheet.' : right >= 7 ? 'Getting the hang of it.' : right >= 4 ? 'Halfway there.' : 'These ones need more miles.';
      host.replaceChildren(el('div', { class: 'page' },
        el('h1', {}, `${right} out of ${CARDS_PER_SESSION}. ${line}`),
        el('p', { class: 'muted' }, deck.title),
        progress(),
        el('div', { class: 'row', style: 'margin-top:1.2rem' },
          el('button', { class: 'btn btn-primary', onclick: start }, 'Go again'),
          el('a', { class: 'btn', href: '#/train' }, 'Back to training'),
        ),
      ));
    };
    ask();
  };

  start();
  return () => { alive = false; };
}
