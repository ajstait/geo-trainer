import { countryName } from '../game/countries';
import { LESSONS, lessonById } from '../lessons/content';
import { drawSvg } from '../lessons/draw';
import { getProgress, markSeen, recordTest } from '../lessons/progress';
import { buildTest, type Question } from '../lessons/quiz';
import type { Lesson, Pair, Variant } from '../lessons/types';
import { recordDrill } from '../stats';
import { saveMyClueOnce } from '../training/myclues';
import { el } from './dom';
import { shell } from './shell';
import { isTouch, onSwipe } from './touch';

type Step =
  | { kind: 'intro' }
  | { kind: 'card'; variant: Variant }
  | { kind: 'pair'; pair: Pair }
  | { kind: 'question'; q: Question; n: number; ok?: boolean }
  | { kind: 'result' };

/** A drawing as a DOM node. SVG comes from our own lesson data. */
export function plate(v: Variant, extra = ''): HTMLElement {
  const d = el('div', { class: `plate-drawing ${extra}`.trim() });
  d.innerHTML = drawSvg(v.drawing);
  return d;
}

const badge = (v: Variant) => v.confidence === 'solid'
  ? el('span', { class: 'badge solid' }, 'Solid clue')
  : el('span', { class: 'badge check', title: 'Believed right, but worth confirming as you play' }, 'Worth double-checking');

const countryList = (codes: string[]) => el('div', { class: 'country-list' }, ...codes.map((c) => el('span', { class: 'plate' }, countryName(c))));

export function progressLabel(l: Lesson): string {
  const p = getProgress(l.id);
  if (p.best !== null) return `Best test: ${p.best} out of ${p.total}`;
  if (p.seen.length) return `${p.seen.length} of ${l.variants.length} cards seen`;
  return 'Not started';
}

/** Tiles for the Training ground. */
export function lessonTiles(): HTMLElement {
  return el('div', { class: 'lesson-shelf' }, ...LESSONS.map((l) => {
    const p = getProgress(l.id);
    const done = p.best !== null;
    return el('a', { class: `lesson-tile${done ? ' done' : ''}`, href: `#/lesson/${l.id}` },
      plate(l.variants.find((v) => v.inTest !== false) ?? l.variants[0], 'small'),
      el('span', { class: 'lesson-title' }, l.title),
      el('span', { class: 'lesson-meta' }, progressLabel(l)),
    );
  }));
}

export function lessonView(root: HTMLElement, [id]: string[]): () => void {
  const lesson = lessonById(id);
  if (!lesson) {
    shell(root, el('h1', {}, 'No lesson by that name'), el('p', { class: 'muted' }, `There isn't a lesson called "${id}".`),
      el('a', { class: 'btn', href: '#/train' }, 'Back to the training ground'));
    return () => {};
  }
  const page = shell(root);
  let steps: Step[] = [];
  let at = 0;
  let score = 0;
  let missed = 0;
  let answered = false;

  const testSteps = (): Step[] => buildTest(lesson, Math.random).map((q, i) => ({ kind: 'question' as const, q, n: i + 1 }));
  steps = [{ kind: 'intro' }, ...lesson.variants.map((variant) => ({ kind: 'card' as const, variant })),
    ...lesson.pairs.map((pair) => ({ kind: 'pair' as const, pair })), ...testSteps(), { kind: 'result' }];
  const firstQuestion = () => steps.findIndex((s) => s.kind === 'question');

  /** Fresh questions and a clean score, then jump to a step. */
  const restart = (to: number) => {
    score = 0;
    missed = 0;
    steps = [...steps.slice(0, firstQuestion()), ...testSteps(), { kind: 'result' }];
    go(to);
  };

  const variant = (vid: string) => lesson.variants.find((v) => v.id === vid)!;
  const canGoBack = () => at > 0 && steps[at].kind !== 'question' && steps[at].kind !== 'result';
  const canGoOn = () => steps[at].kind !== 'question' || answered;

  const go = (to: number) => {
    at = Math.max(0, Math.min(steps.length - 1, to));
    answered = false;
    render();
    window.scrollTo(0, 0);
  };

  const nav = (nextLabel: string) => el('div', { class: 'lesson-nav' },
    el('button', { class: 'btn', disabled: !canGoBack(), onclick: () => go(at - 1) }, 'Back'),
    el('span', { class: 'muted nav-hint' }, steps[at].kind === 'question' ? '' : isTouch() ? 'Swipe for the next card' : 'Arrow keys work too'),
    el('button', { class: 'btn btn-primary', disabled: !canGoOn(), onclick: () => go(at + 1) }, nextLabel),
  );

  const strip = () => el('div', { class: 'progress', 'aria-hidden': 'true' },
    ...steps.slice(0, -1).map((s, i) => el('i', { class: s.kind === 'question' && s.ok !== undefined ? (s.ok ? 'right' : 'wrong') : i < at ? 'seen' : i === at ? 'here' : undefined })));

  function render(): void {
    const s = steps[at];
    const spread = el('div', { class: 'lesson-spread' });
    let next = 'Next card';
    if (s.kind === 'intro') {
      const shown = lesson!.variants.slice(0, 4);
      spread.append(
        el('div', { class: 'collage' }, ...shown.map((v) => plate(v, 'small'))),
        el('div', { class: 'lesson-text' },
          el('h1', {}, lesson!.title),
          el('h3', {}, 'Why it helps'), el('p', {}, lesson!.why),
          el('h3', {}, 'Where to look'), el('p', {}, lesson!.where),
          el('p', { class: 'muted' }, `${lesson!.variants.length} cards, ${lesson!.pairs.length ? `${lesson!.pairs.length} look-alike${lesson!.pairs.length === 1 ? '' : 's'}, ` : ''}then an 8-question test.`),
        ),
      );
      next = 'Start the cards';
    }
    if (s.kind === 'card') {
      markSeen(lesson!.id, s.variant.id);
      spread.append(plate(s.variant), el('div', { class: 'lesson-text' },
        badge(s.variant),
        el('h2', {}, s.variant.name),
        el('p', { class: 'tip' }, s.variant.tip),
        s.variant.inTest === false ? el('p', { class: 'hand' }, 'The usual look. Not in the test.') : null,
        countryList(s.variant.countries),
      ));
    }
    if (s.kind === 'pair') {
      const a = variant(s.pair.a), b = variant(s.pair.b);
      const side = (v: Variant) => el('figure', {}, plate(v), el('figcaption', {}, el('strong', {}, v.name), el('br'), v.countries.map(countryName).join(', ')));
      spread.classList.add('pair');
      spread.append(el('h2', {}, 'Spot the difference'), el('div', { class: 'pair-row' }, side(a), side(b)), el('p', { class: 'hand note' }, s.pair.note));
      if (steps[at + 1]?.kind === 'question') next = 'Take the test';
    }
    if (s.kind === 'question') {
      const feedback = el('div', { class: 'feedback', 'aria-live': 'polite' });
      const answer = (choice: string, buttons: HTMLButtonElement[], choices: string[]) => {
        if (answered) return;
        answered = true;
        const correct = choice === s.q.answer;
        const v = s.q.kind === 'country' ? s.q.variant : variant(s.q.answer);
        const country = s.q.kind === 'country' ? s.q.answer : s.q.country;
        s.ok = correct;
        page.querySelector('.progress')?.replaceWith(strip());
        if (correct) score++;
        else if (saveMyClueOnce({ category: lesson!.category, country, note: `${v.name}: ${v.tip}`, source: { type: 'drawing', lessonId: lesson!.id, variantId: v.id } })) missed++;
        recordDrill(`Lesson: ${lesson!.title}`, country, correct);
        buttons.forEach((b, i) => {
          b.disabled = true;
          if (choices[i] === s.q.answer) b.classList.add('right');
          else if (choices[i] === choice) b.classList.add('wrong');
          else b.classList.add('dim');
        });
        const wrongText = s.q.kind === 'country' ? `Not quite. It's ${countryName(s.q.answer)}.` : `Not quite. It's the one in green: ${v.name.toLowerCase()}.`;
        feedback.replaceChildren(el('strong', {}, correct ? 'Correct.' : wrongText), el('span', { class: 'hand' }, v.tip));
        page.querySelector('.lesson-nav .btn-primary')?.removeAttribute('disabled');
      };
      if (s.q.kind === 'country') {
        const buttons = s.q.choices.map((c) => el('button', { class: 'btn choice', onclick: () => answer(c, buttons, (s.q as Question).choices) }, countryName(c)));
        spread.append(plate(s.q.variant), el('div', { class: 'lesson-text' },
          el('p', { class: 'muted' }, `Question ${s.n} of ${steps.filter((x) => x.kind === 'question').length}`),
          el('h2', {}, 'Which country uses this?'), el('div', { class: 'choices' }, ...buttons), feedback));
      } else {
        const buttons = s.q.choices.map((vid) => el('button', { class: 'drawing-choice', 'aria-label': variant(vid).name, onclick: () => answer(vid, buttons, (s.q as Question).choices) }, plate(variant(vid), 'small')));
        spread.classList.add('pick');
        spread.append(el('div', { class: 'lesson-text' },
          el('p', { class: 'muted' }, `Question ${s.n} of ${steps.filter((x) => x.kind === 'question').length}`),
          el('h2', {}, `Which one would you see in ${countryName(s.q.country)}?`), feedback),
          el('div', { class: 'drawing-choices' }, ...buttons));
      }
      next = steps[at + 1]?.kind === 'result' ? 'See how you did' : 'Next question';
    }
    if (s.kind === 'result') {
      const total = steps.filter((x) => x.kind === 'question').length;
      recordTest(lesson!.id, score, total);
      const line = score === total ? 'Clean sheet.' : score >= 6 ? 'Getting the hang of it.' : score >= 4 ? 'Halfway there.' : 'These ones need more miles.';
      const wrongIds = [...new Set(steps.flatMap((x) => x.kind === 'question' && x.ok === false ? [x.q.kind === 'country' ? x.q.variant.id : x.q.answer] : []))];
      spread.classList.add('pair', 'finished');
      spread.append(el('div', { class: 'lesson-text' },
        el('h1', {}, `${score} out of ${total}. ${line}`),
        wrongIds.length ? el('div', {},
          el('h3', {}, 'Have another look at these'),
          el('div', { class: 'missed-row' }, ...wrongIds.map((vid) => { const v = variant(vid); return el('figure', {}, plate(v, 'small'), el('figcaption', {}, el('strong', {}, v.name), el('br'), v.countries.map(countryName).join(', '))); })),
        ) : null,
        missed ? el('p', {}, `${missed} drawing${missed === 1 ? '' : 's'} you missed went onto your ${lesson!.category} notebook page, so you can drill ${missed === 1 ? 'it' : 'them'} later.`) : null,
        el('div', { class: 'row' },
          el('button', { class: 'btn btn-primary', onclick: () => restart(firstQuestion()) }, 'Take the test again'),
          el('button', { class: 'btn', onclick: () => restart(1) }, 'Go over the cards'),
          el('a', { class: 'btn', href: '#/train' }, 'Back to the training ground'),
        ),
      ));
    }
    page.replaceChildren(
      el('div', { class: 'lesson-head' }, el('a', { href: '#/train', class: 'muted' }, 'Training ground'), el('span', { class: 'muted' }, ' / '), el('span', {}, lesson!.title)),
      strip(), spread,
    );
    if (s.kind !== 'result') page.append(nav(next));
  }

  const key = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight' && canGoOn() && at < steps.length - 1) go(at + 1);
    if (e.key === 'ArrowLeft' && canGoBack()) go(at - 1);
  };
  document.addEventListener('keydown', key);
  onSwipe(page, (dir) => {
    if (dir === 'left' && canGoOn() && at < steps.length - 1) go(at + 1);
    if (dir === 'right' && canGoBack()) go(at - 1);
  });
  render();
  return () => document.removeEventListener('keydown', key);
}
