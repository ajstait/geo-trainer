import { countryName, CONTINENTS } from '../game/countries';
import { apiKey } from '../maps/google';
import { accuracy, getDrillStats } from '../stats';
import { load, save } from '../storage';
import { mapillaryToken } from '../training/mapillary';
import { myCluesPack } from '../training/myclues';
import { CATEGORIES, validatePack, type ClueItem } from '../training/packs';
import { TIPS } from '../training/tips';
import { el } from './dom';
import { regionSelect } from './regions';
import { navigate } from './router';
import { toast } from './saveclue';
import { shell } from './shell';
import { lessonTiles } from './lesson';

const pct = (a: { right: number; total: number }) => (a.total ? `${Math.round((100 * a.right) / a.total)}% right over ${a.total} cards` : 'Not drilled yet');

export function trainView(root: HTMLElement): void {
  const stats = getDrillStats();
  const hasKey = !!apiKey();

  const quizRegion = regionSelect({ kind: 'world' });
  const sandboxCountry = regionSelect({ kind: 'country', code: 'FR' }, { countriesOnly: true });
  const mlyContinent = el('select', { class: 'input' }, ...CONTINENTS.map((c) => el('option', { value: c }, c)));

  const categoryCard = (cat: (typeof CATEGORIES)[number]) => {
    const n = myCluesPack(cat).items.length;
    const tips = TIPS[cat];
    const tipList = el('ul', { class: 'tips', hidden: true },
      ...tips.map((t) => el('li', {}, el('span', { class: 'cc' }, t.countries.map(countryName).join(', ')), ': ', t.tip)));
    if (!tips.length) tipList.append(el('li', {}, 'Blank page so far. Save the ones you spot.'));
    return el('div', { class: 'page-card' },
      el('h3', {}, cat),
      el('span', { class: 'count' }, n ? `${n} clue${n === 1 ? '' : 's'} collected. ${pct(accuracy(stats[cat]))}` : 'No clues collected yet'),
      tipList,
      el('div', { class: 'row' },
        el('button', { class: 'btn btn-small', 'aria-expanded': 'false', onclick: (e: Event) => {
          tipList.hidden = !tipList.hidden;
          (e.currentTarget as HTMLElement).setAttribute('aria-expanded', String(!tipList.hidden));
          (e.currentTarget as HTMLElement).textContent = tipList.hidden ? 'Read notes' : 'Hide notes';
        } }, 'Read notes'),
        el('button', { class: 'btn btn-small btn-primary', disabled: n === 0, title: n ? undefined : 'Save a clue in this category first', onclick: () => navigate(`#/drill/my/${encodeURIComponent(cat)}`) }, 'Drill these'),
      ),
    );
  };

  const fileInput = el('input', { type: 'file', accept: 'application/json', hidden: true });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const packs = (Array.isArray(data) ? data : [data]).map(validatePack);
      const all = load<Record<string, ClueItem[]>>('myclues', {});
      let added = 0;
      for (const p of packs) {
        const existing = new Set((all[p.category] ?? []).map((i) => i.id));
        const fresh = p.items.filter((i) => !existing.has(i.id));
        all[p.category] = [...(all[p.category] ?? []), ...fresh];
        added += fresh.length;
      }
      save('myclues', all);
      toast(`Imported ${added} clue${added === 1 ? '' : 's'}`);
      navigate('#/train');
    } catch (e) {
      toast(`Couldn't import that file. ${e instanceof Error ? e.message : e}`);
    }
  });
  const exportClues = () => {
    const packs = CATEGORIES.map((c) => myCluesPack(c)).filter((p) => p.items.length);
    const url = URL.createObjectURL(new Blob([JSON.stringify(packs, null, 2)], { type: 'application/json' }));
    el('a', { href: url, download: 'geo-trainer-clues.json' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  shell(root,
    el('h1', {}, 'Training ground'),
    el('p', { class: 'muted' }, 'No clock and no points here. Just you, the roadside and a notebook.'),
    el('h2', { style: 'margin-top:2rem' }, 'Lessons'),
    el('p', { class: 'muted' }, 'A field guide to the roadside: learn one kind of clue from drawings, compare the look-alikes, then take a short test.'),
    lessonTiles(),
    el('h2', { style: 'margin-top:2.75rem' }, 'Practice'),
    el('section', { class: 'lanes' },
      el('div', { class: 'panel go' },
        el('h2', {}, 'Country quiz'),
        el('p', {}, 'Dropped somewhere random. Look around, then pick from four countries.'),
        el('label', { class: 'field' }, el('span', {}, 'Where to'), quizRegion),
        el('button', { class: 'btn btn-primary', disabled: !hasKey, onclick: () => navigate(`#/drill/quiz/${encodeURIComponent(quizRegion.value)}`) }, 'Start quiz'),
      ),
      el('div', { class: 'panel roam' },
        el('h2', {}, 'Sandbox'),
        el('p', {}, 'Explore one country for as long as you like. Jot notes and save clues as you go.'),
        el('label', { class: 'field' }, el('span', {}, 'Country'), sandboxCountry),
        el('button', { class: 'btn', disabled: !hasKey, onclick: () => navigate(`#/sandbox/${sandboxCountry.value.slice(2)}`) }, 'Open sandbox'),
      ),
      el('div', { class: 'panel signs' },
        el('h2', {}, 'Real road signs'),
        mapillaryToken()
          ? el('p', {}, `Photos of actual signs from Mapillary. ${pct(accuracy(stats['Road signs (Mapillary)']))}.`)
          : el('p', {}, 'Photos of actual signs from Mapillary. Add ', el('code', {}, 'VITE_MAPILLARY_TOKEN'), ' to .env.local to switch this on.'),
        el('label', { class: 'field' }, el('span', {}, 'Continent'), mlyContinent),
        el('button', { class: 'btn', disabled: !mapillaryToken(), onclick: () => navigate(`#/drill/mly/${encodeURIComponent(mlyContinent.value)}`) }, 'Start sign drill'),
      ),
    ),
    el('h2', { style: 'margin-top:2.75rem' }, 'Your notebook'),
    el('p', { class: 'muted' }, 'One page per kind of clue. Pages fill up when you press Save clue during a game or in the sandbox.'),
    el('div', { class: 'notebook' }, ...CATEGORIES.map(categoryCard)),
    el('div', { class: 'row', style: 'margin-top:1.75rem' },
      el('button', { class: 'btn btn-small', onclick: exportClues }, 'Export clues'),
      el('button', { class: 'btn btn-small', onclick: () => fileInput.click() }, 'Import clues'),
      fileInput,
    ),
  );
}
