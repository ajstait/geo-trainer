import { countryName } from '../game/countries';
import { MAX_ROUND_SCORE } from '../game/scoring';
import type { Maps, Pov } from '../maps/google';
import type { GameRecord, RoundResult } from '../storage';
import { el, formatDistance, formatTime } from './dom';
import { baseMap, line, pin } from './mapstyle';
import { navigate } from './router';
import { openSaveClue } from './saveclue';

const stat = (k: string, v: string) => el('div', { class: 'stat' }, el('span', { class: 'k' }, k), el('span', { class: 'v' }, v));
const bar = (score: number, max: number) => el('div', { class: 'scorebar' }, el('div', { style: `width:${(100 * score) / max}%` }));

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
  const single = rounds.length === 1 && !rounds[0].guess;
  if (single) { map.setCenter(rounds[0].truth); map.setZoom(4); }
  else map.fitBounds(bounds, 60);
}

export function showRoundResult(
  stage: HTMLElement, maps: Maps, r: RoundResult,
  info: { round: number; pov: Pov; last: boolean }, onNext: () => void,
): void {
  const mapEl = el('div', { class: 'rmap' });
  const nextBtn = el('button', { class: 'btn btn-primary', onclick: () => { document.removeEventListener('keydown', key); onNext(); } },
    info.last ? 'See summary' : 'Next round');
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextBtn.click(); } };
  stage.replaceChildren(el('div', { class: 'result' },
    mapEl,
    el('div', { class: 'panel' },
      stat(`Round ${info.round}`, countryName(r.countryCode)),
      stat('Distance', formatDistance(r.distanceKm)),
      stat('Time', formatTime(r.seconds)),
      el('div', { class: 'stat' }, el('span', { class: 'k' }, 'Score'), el('span', { class: 'v' }, r.score.toLocaleString()), bar(r.score, MAX_ROUND_SCORE)),
      el('div', { class: 'spacer' }),
      el('button', { class: 'btn', onclick: () => openSaveClue({ panoId: r.panoId, pov: info.pov, country: r.countryCode }) }, 'Save clue'),
      nextBtn,
    ),
  ));
  // Let the keypress that submitted the guess finish before listening.
  setTimeout(() => document.addEventListener('keydown', key), 300);
  drawRounds(maps, baseMap(mapEl, maps), [r], false);
}

export function showSummary(stage: HTMLElement, maps: Maps, g: GameRecord, max: number, again: () => void): void {
  const mapEl = el('div', { class: 'rmap' });
  stage.replaceChildren(el('div', { class: 'result' },
    mapEl,
    el('div', { class: 'panel' },
      el('div', { class: 'stat' }, el('span', { class: 'k' }, 'Total'), el('span', { class: 'v' }, `${g.total.toLocaleString()} / ${max.toLocaleString()}`), bar(g.total, max)),
      ...g.rounds.map((r, i) => stat(`${i + 1}. ${countryName(r.countryCode)}`, `${r.score.toLocaleString()} · ${formatDistance(r.distanceKm)}`)),
      el('div', { class: 'spacer' }),
      el('button', { class: 'btn', onclick: () => navigate('#/') }, 'Home'),
      el('button', { class: 'btn btn-primary', onclick: again }, 'Play again'),
    ),
  ));
  drawRounds(maps, baseMap(mapEl, maps), g.rounds, true);
}
