import { apiKey } from '../maps/google';
import { getSettings, save, type Settings, type TimerSec } from '../storage';
import { el } from './dom';
import { regionSelect, valueToRegion } from './regions';
import { navigate } from './router';

export function setupNotice(): HTMLElement {
  return el('div', { class: 'notice' },
    el('h3', {}, 'Add your Google Maps API key'),
    el('p', {}, 'Create a file called ', el('code', {}, '.env.local'), ' in the project folder containing:'),
    el('pre', {}, 'VITE_GOOGLE_MAPS_API_KEY=your-key-here'),
    el('p', {}, 'Then restart ', el('code', {}, 'npm run dev'), '. See the README for how to get a key.'),
  );
}

export function homeView(root: HTMLElement): void {
  const hasKey = !!apiKey();
  const settings = getSettings();
  const update = (patch: Partial<Settings>) => save('settings', { ...getSettings(), ...patch });

  const region = regionSelect(settings.region);
  region.addEventListener('change', () => update({ region: valueToRegion(region.value) }));

  const move = el('input', { type: 'checkbox', checked: settings.allowMove });
  move.addEventListener('change', () => update({ allowMove: move.checked }));

  const timer = el('select', { class: 'input' },
    el('option', { value: '0' }, 'No limit'),
    el('option', { value: '60' }, '1 minute'),
    el('option', { value: '120' }, '2 minutes'),
    el('option', { value: '300' }, '5 minutes'),
  );
  timer.value = String(settings.timerSec);
  timer.addEventListener('change', () => update({ timerSec: Number(timer.value) as TimerSec }));

  root.append(
    el('main', { class: 'home' },
      el('header', { class: 'hero' },
        el('p', { class: 'eyebrow' }, 'Where in the world?'),
        el('h1', {}, 'Geo Trainer'),
        el('p', { class: 'lede' }, 'Five rounds of Street View. Look around, read the clues, drop a pin. Closer and faster scores more.'),
      ),
      hasKey ? null : setupNotice(),
      el('section', { class: 'cards' },
        el('div', { class: 'card card-play' },
          el('h2', {}, 'Play'),
          el('label', { class: 'field' }, el('span', {}, 'Region'), region),
          el('label', { class: 'field' }, el('span', {}, 'Time limit'), timer),
          el('label', { class: 'field check' }, move, el('span', {}, 'Allow moving')),
          el('button', { class: 'btn btn-primary', disabled: !hasKey, onclick: () => navigate('#/play') }, 'Start game'),
        ),
        el('div', { class: 'card' },
          el('h2', {}, 'Training'),
          el('p', {}, 'Country quiz, clue drills, study notes and a no-pressure sandbox.'),
          el('button', { class: 'btn', onclick: () => navigate('#/train') }, 'Open training'),
        ),
        el('div', { class: 'card' },
          el('h2', {}, 'Stats'),
          el('p', {}, 'Your scores, weakest countries and drill accuracy.'),
          el('button', { class: 'btn', onclick: () => navigate('#/stats') }, 'View stats'),
        ),
      ),
    ),
  );
}
