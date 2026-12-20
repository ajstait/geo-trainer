import { apiKey } from '../maps/google';
import { getGames, getSettings, save, type Settings, type TimerSec } from '../storage';
import { myCluesPack } from '../training/myclues';
import { CATEGORIES } from '../training/packs';
import { el, ordinal } from './dom';
import { regionSelect, valueToRegion } from './regions';
import { navigate } from './router';

export function setupNotice(): HTMLElement {
  return el('div', { class: 'notice', role: 'alert' },
    el('span', { class: 'bang', 'aria-hidden': 'true' }, '!'),
    el('h3', {}, 'Needs a Google Maps key first'),
    el('p', {}, 'Street View comes from Google, so the game needs your own key. Create ', el('code', {}, '.env.local'), ' in the project folder with this line:'),
    el('pre', {}, 'VITE_GOOGLE_MAPS_API_KEY=your-key-here'),
    el('p', {}, 'Then restart ', el('code', {}, 'npm run dev'), '. The README walks through getting a key.'),
  );
}

const dest = (arrow: string, name: string, sub: string, dist: string, onclick: () => void, disabled = false) =>
  el('button', { class: 'dest', onclick, disabled },
    el('span', { class: 'arrow', 'aria-hidden': 'true' }, arrow),
    el('span', {}, el('span', { class: 'name' }, name), el('span', { class: 'sub' }, sub)),
    el('span', { class: 'dist' }, dist),
  );

export function homeView(root: HTMLElement): void {
  const hasKey = !!apiKey();
  const settings = getSettings();
  const update = (patch: Partial<Settings>) => save('settings', { ...getSettings(), ...patch });

  const region = regionSelect(settings.region);
  region.addEventListener('change', () => update({ region: valueToRegion(region.value) }));

  const move = el('input', { type: 'checkbox', checked: settings.allowMove });
  move.addEventListener('change', () => update({ allowMove: move.checked }));

  const timer = el('select', { class: 'input' },
    el('option', { value: '0' }, 'Take your time'),
    el('option', { value: '60' }, '1 minute a round'),
    el('option', { value: '120' }, '2 minutes a round'),
    el('option', { value: '300' }, '5 minutes a round'),
  );
  timer.value = String(settings.timerSec);
  timer.addEventListener('change', () => update({ timerSec: Number(timer.value) as TimerSec }));

  const games = getGames();
  const best = games.length ? Math.max(...games.map((g) => g.total)).toLocaleString() : '—';
  const clues = CATEGORIES.reduce((n, c) => n + myCluesPack(c).items.length, 0);

  root.append(
    el('main', { class: 'home' },
      el('div', { class: 'post-wrap' },
        el('div', { class: 'bigsign' },
          el('div', { class: 'title' },
            el('h1', {}, 'Geo Trainer'),
            el('span', {}, 'Somewhere, Earth'),
          ),
          dest('↑', 'Play', '5 rounds, then see how you did', `${ordinal(games.length + 1)} trip`, () => navigate('#/play'), !hasKey),
          dest('↰', 'Training ground', 'Country quiz, clue drills, sandbox', `${clues} clue${clues === 1 ? '' : 's'}`, () => navigate('#/train')),
          dest('↱', 'Logbook', 'Scores and the countries that trip you up', `best ${best}`, () => navigate('#/stats')),
        ),
        el('div', { class: 'posts', 'aria-hidden': 'true' }, el('i'), el('i')),
      ),
      el('p', { class: 'lede' }, "You'll be dropped on a road somewhere. Look around, read the signs, then pin where you think you are. Closer and quicker scores more."),
      hasKey ? null : setupNotice(),
      el('section', { class: 'trip', 'aria-label': 'Game settings' },
        el('label', { class: 'field' }, el('span', {}, 'Where to'), region),
        el('label', { class: 'field' }, el('span', {}, 'Clock'), timer),
        el('label', { class: 'field check' }, move, el('span', {}, 'Let me walk around')),
      ),
    ),
  );
}
