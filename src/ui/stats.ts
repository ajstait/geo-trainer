import { countryName } from '../game/countries';
import { accuracy, gameSummary, getDrillStats, worstCountries } from '../stats';
import { getGames } from '../storage';
import { el, formatDistance } from './dom';
import { shell } from './shell';

export function statsView(root: HTMLElement): void {
  const games = getGames();
  const s = gameSummary(games);
  const drill = getDrillStats();
  const stat = (k: string, v: string) => el('div', { class: 'plate' }, el('small', {}, k), el('b', {}, v));

  shell(root,
    el('h1', {}, 'Logbook'),
    el('section', { class: 'tally' },
      stat('Trips', String(s.played)),
      stat('Average score', s.average.toLocaleString()),
      stat('Best game', s.best.toLocaleString()),
    ),
    el('h2', {}, 'Countries that trip you up'),
    games.length
      ? el('table', { class: 'stats' },
        el('tr', {}, el('th', {}, 'Country'), el('th', {}, 'Rounds'), el('th', {}, 'Average points'), el('th', {}, 'Average miss')),
        ...worstCountries(games, 8).map((c) => el('tr', {},
          el('td', {}, countryName(c.code)), el('td', {}, String(c.rounds)), el('td', {}, c.avgScore.toLocaleString()), el('td', {}, formatDistance(c.avgKm)))))
      : el('p', { class: 'muted' }, 'Nothing logged yet. Finish a game and your weakest countries show up here.'),
    el('h2', { style: 'margin-top:2.5rem' }, 'Drills'),
    Object.keys(drill).length
      ? el('table', { class: 'stats' },
        el('tr', {}, el('th', {}, 'Drill'), el('th', {}, 'Accuracy'), el('th', {}, 'Mixed up most')),
        ...Object.entries(drill).map(([cat, byCountry]) => {
          const a = accuracy(byCountry);
          const missed = Object.entries(byCountry).filter(([, v]) => v.wrong > 0).sort((x, y) => y[1].wrong - x[1].wrong).slice(0, 3).map(([c]) => countryName(c));
          return el('tr', {}, el('td', {}, cat), el('td', {}, `${Math.round((100 * a.right) / a.total)}% (${a.right}/${a.total})`), el('td', {}, missed.join(', ') || '—'));
        }))
      : el('p', { class: 'muted' }, 'No drills yet. Try the country quiz in the training ground.'),
  );
}
