import { finishRound, ROUNDS_PER_GAME } from '../game/round';
import type { Location } from '../game/sampler';
import { MAX_ROUND_SCORE } from '../game/scoring';
import { getContext, type GameContext } from '../maps/context';
import { createPanorama, currentPov } from '../maps/google';
import { addGame, getSettings, type RoundResult, type Settings } from '../storage';
import { el, formatTime } from './dom';
import { createGuessMap } from './guessmap';
import { regionLabel } from './regions';
import { showRoundResult, showSummary } from './results';
import { errorOverlay, loadingOverlay } from './states';

export function playView(root: HTMLElement): () => void {
  const stage = el('div', { class: 'stage' });
  root.append(stage);
  const game = new Game(stage, getSettings());
  game.start();
  return () => game.dispose();
}

class Game {
  private results: RoundResult[] = [];
  private ctx!: GameContext;
  private upcoming: Promise<Location> | null = null;
  private alive = true;
  private tick: number | undefined;
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor(private stage: HTMLElement, private settings: Settings) {}

  start(): void {
    this.stage.replaceChildren(loadingOverlay('Unfolding the map…'));
    getContext().then(
      (ctx) => { this.ctx = ctx; this.playRound(); },
      (err) => this.alive && this.stage.replaceChildren(errorOverlay(err, () => this.start())),
    );
  }

  dispose(): void {
    this.alive = false;
    this.stopTimer();
  }

  private fetchLocation(): Promise<Location> {
    const p = this.ctx.next(this.settings.region);
    p.catch(() => {}); // handled when awaited
    return p;
  }

  private async playRound(): Promise<void> {
    if (!this.alive) return;
    const n = this.results.length + 1;
    this.stage.replaceChildren(loadingOverlay(n === 1 ? `Driving somewhere in ${regionLabel(this.settings.region) === 'World' ? 'the world' : regionLabel(this.settings.region)}…` : `Driving to round ${n}…`));
    let loc: Location;
    try {
      loc = await (this.upcoming ?? this.fetchLocation());
    } catch (err) {
      this.upcoming = null;
      if (this.alive) this.stage.replaceChildren(errorOverlay(err, () => this.playRound()));
      return;
    }
    this.upcoming = n < ROUNDS_PER_GAME ? this.fetchLocation() : null;
    if (!this.alive) return;

    const panoEl = el('div', { class: 'pano' });
    const timerChip = el('span', { class: 'plate', role: 'timer' }, '0:00');
    const total = this.results.reduce((s, r) => s + r.score, 0);
    const guess = createGuessMap(this.ctx.maps, () => submit());
    this.stage.replaceChildren(
      panoEl,
      el('div', { class: 'hud' },
        el('a', { class: 'plate', href: '#/', title: 'Leave this game' }, '✕'),
        el('span', { class: 'plate green' }, el('small', {}, 'Round'), `${n} of ${ROUNDS_PER_GAME}`),
        el('span', { class: 'plate' }, total.toLocaleString(), el('small', {}, 'pts')),
        timerChip,
      ),
      guess.el,
    );
    const pano = createPanorama(panoEl, this.ctx.maps, { panoId: loc.panoId, allowMove: this.settings.allowMove });

    const started = performance.now();
    const limit = this.settings.timerSec;
    const elapsed = () => (performance.now() - started) / 1000;
    let done = false;
    const submit = () => {
      if (done) return;
      done = true;
      this.stopTimer();
      const seconds = limit ? Math.min(limit, elapsed()) : elapsed();
      const result = finishRound({ truth: loc.location, countryCode: loc.countryCode, panoId: loc.panoId }, guess.getPin(), seconds);
      this.results.push(result);
      const pov = currentPov(pano);
      showRoundResult(this.stage, this.ctx.maps, result, { round: n, pov, last: n === ROUNDS_PER_GAME }, () => this.next());
    };
    this.tick = window.setInterval(() => {
      const t = elapsed();
      if (limit) {
        const left = limit - t;
        timerChip.textContent = formatTime(Math.ceil(left));
        timerChip.classList.toggle('warn', left <= 30 && left > 10);
        timerChip.classList.toggle('stop', left <= 10);
        if (left <= 0) submit();
      } else {
        timerChip.textContent = formatTime(t);
      }
    }, 250);
    this.keyHandler = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && guess.getPin()) { e.preventDefault(); submit(); }
    };
    document.addEventListener('keydown', this.keyHandler);
  }

  private next(): void {
    if (this.results.length < ROUNDS_PER_GAME) {
      this.playRound();
      return;
    }
    const record = { at: Date.now(), rounds: this.results, total: this.results.reduce((s, r) => s + r.score, 0) };
    addGame(record);
    showSummary(this.stage, this.ctx.maps, record, ROUNDS_PER_GAME * MAX_ROUND_SCORE, () => {
      this.results = [];
      this.playRound();
    });
  }

  private stopTimer(): void {
    window.clearInterval(this.tick);
    if (this.keyHandler) document.removeEventListener('keydown', this.keyHandler);
    this.keyHandler = null;
  }
}

