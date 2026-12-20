import { countryName } from '../game/countries';
import { MAX_ROUND_SCORE } from '../game/scoring';
import type { Maps, Pov } from '../maps/google';
import type { GameRecord, RoundResult } from '../storage';
import { tripVerdict, verdict } from './copy';
import { el, formatDistance, formatTime } from './dom';
import { baseMap, line, pin } from './mapstyle';
import { navigate } from './router';
import { openSaveClue } from './saveclue';

const signLine = (k: string, v: string) => el('div', { class: 'line' }, el('span', {}, k), el('span', {}, v));

/** Ten little km-posts that light up with the score. */
function kmPosts(score: number, max: number): HTMLElement {
  const lit = Math.round((10 * score) / max);
  return el('div', { class: 'kmposts', role: 'img', 'aria-label': `${score} of ${max} points` },
    ...Array.from({ length: 10 }, (_, i) => el('i', { class: i < lit ? 'on' : undefined })));
}

function drawRounds(maps: Maps, map: google.maps.Map, rounds: RoundResult[], numbered: boolean): void {
  const bounds = new maps.LatLngBounds();
  rounds.forEach((r, i) => {
    pin(maps, map, r.truth, 'truth', numbered ? String(i + 1) : undefined);
    bounds.extend(r.truth);
    if (r.guess) {
      pin(maps, map, r.guess, 'guess');
      line(maps, map, r.guess, r.truth);
      bounds.extend(r.guess);
    }
  });
  if (rounds.length === 1 && !rounds[0].guess) { map.setCenter(rounds[0].truth); map.setZoom(4); }
  else map.fitBounds(bounds, 60);
}

function onEnter(button: HTMLButtonElement): () => void {
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); button.click(); } };
  // Let the keypress that submitted the guess finish before listening.
  const t = setTimeout(() => document.addEventListener('keydown', key), 300);
  return () => { clearTimeout(t); document.removeEventListener('keydown', key); };
}

export function showRoundResult(
  stage: HTMLElement, maps: Maps, r: RoundResult,
  info: { round: number; pov: Pov; last: boolean }, onNext: () => void,
): void {
  const mapEl = el('div', { class: 'rmap' });
  let stop = () => {};
  const nextBtn = el('button', { class: 'btn btn-primary', onclick: () => { stop(); onNext(); } }, info.last ? 'See the whole trip' : 'Next round');
  stage.replaceChildren(el('div', { class: 'result' },
    mapEl,
    el('div', { class: 'distsign-bar' },
      el('div', { class: 'distsign', role: 'status' },
        el('div', { class: 'verdict' }, verdict(r.score, r.guess !== null)),
        signLine('It was', countryName(r.countryCode)),
        signLine('Your pin', r.guess ? `${formatDistance(r.distanceKm)} away` : '—'),
        signLine('Time', formatTime(r.seconds)),
        signLine('Points', `${r.score.toLocaleString()} / ${MAX_ROUND_SCORE.toLocaleString()}`),
        kmPosts(r.score, MAX_ROUND_SCORE),
      ),
      el('div', { class: 'spacer' }),
      el('button', { class: 'btn', onclick: () => openSaveClue({ panoId: r.panoId, pov: info.pov, country: r.countryCode }) }, 'Save clue'),
      nextBtn,
    ),
  ));
  stop = onEnter(nextBtn);
  drawRounds(maps, baseMap(mapEl, maps), [r], false);
}

export function showSummary(stage: HTMLElement, maps: Maps, g: GameRecord, max: number, again: () => void): void {
  const mapEl = el('div', { class: 'rmap' });
  let stop = () => {};
  const againBtn = el('button', { class: 'btn btn-primary', onclick: () => { stop(); again(); } }, 'New trip');
  stage.replaceChildren(el('div', { class: 'result' },
    mapEl,
    el('div', { class: 'distsign-bar' },
      el('div', { class: 'distsign', role: 'status' },
        el('div', { class: 'verdict' }, tripVerdict(g.total)),
        el('div', { class: 'line total' }, el('span', {}, 'Total'), el('span', {}, g.total.toLocaleString())),
        signLine('Out of', max.toLocaleString()),
        kmPosts(g.total, max),
      ),
      el('div', { class: 'trip-list' },
        ...g.rounds.map((r, i) => el('div', { class: 'plate' },
          el('small', {}, `${i + 1}. ${countryName(r.countryCode)}`),
          `${r.score.toLocaleString()} pts`,
          el('small', {}, formatDistance(r.distanceKm))))),
      el('button', { class: 'btn', onclick: () => { stop(); navigate('#/'); } }, 'Back to the start'),
      againBtn,
    ),
  ));
  stop = onEnter(againBtn);
  drawRounds(maps, baseMap(mapEl, maps), g.rounds, true);
}
