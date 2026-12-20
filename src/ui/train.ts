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

const pct = (a: { right: number; total: number }) => (a.total ? `${Math.round((100 * a.right) / a.total)}% of ${a.total}` : 'no answers yet');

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
      ...tips.map((t) => el('li', {}, el('span', { class: 'cc' }, t.countries.map(countryName).join(', ')), ' — ', t.tip)));
    if (!tips.length) tipList.append(el('li', { class: 'muted' }, 'No notes yet. Save clues as you play to build this deck.'));
    return el('div', { class: 'card' },
      el('h3', {}, cat),
      el('p', {}, `${n} saved clue${n === 1 ? '' : 's'} · ${pct(accuracy(stats[cat]))}`),
      tipList,
      el('div', { class: 'row' },
        el('button', { class: 'btn btn-small', onclick: () => { tipList.hidden = !tipList.hidden; } }, 'Study notes'),
        el('button', { class: 'btn btn-small btn-primary', disabled: n === 0, onclick: () => navigate(`#/drill/my/${encodeURIComponent(cat)}`) }, 'Drill'),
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
      toast(`Import failed: ${e instanceof Error ? e.message : e}`);
    }
  });
  const exportClues = () => {
    const packs = CATEGORIES.map((c) => myCluesPack(c)).filter((p) => p.items.length);
    const url = URL.createObjectURL(new Blob([JSON.stringify(packs, null, 2)], { type: 'application/json' }));
    el('a', { href: url, download: 'geo-trainer-clues.json' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  shell(root,
    el('h1', {}, 'Training'),
    el('section', { class: 'cards' },
      el('div', { class: 'card card-play' },
        el('h2', {}, 'Country quiz'),
        el('p', {}, 'A random Street View spot. Look around, then pick the country from four.'),
        el('label', { class: 'field' }, el('span', {}, 'Region'), quizRegion),
        el('button', { class: 'btn btn-primary', disabled: !hasKey, onclick: () => navigate(`#/drill/quiz/${encodeURIComponent(quizRegion.value)}`) }, 'Start quiz'),
      ),
      el('div', { class: 'card' },
        el('h2', {}, 'Sandbox'),
        el('p', {}, 'Explore one country with no timer. Take notes and save clues.'),
        el('label', { class: 'field' }, el('span', {}, 'Country'), sandboxCountry),
        el('button', { class: 'btn', disabled: !hasKey, onclick: () => navigate(`#/sandbox/${sandboxCountry.value.slice(2)}`) }, 'Open sandbox'),
      ),
      el('div', { class: 'card' },
        el('h2', {}, 'Road signs (Mapillary)'),
        mapillaryToken()
          ? el('p', {}, `Real sign photos from Mapillary. ${pct(accuracy(stats['Road signs (Mapillary)']))}`)
          : el('p', {}, 'Add ', el('code', {}, 'VITE_MAPILLARY_TOKEN'), ' to .env.local to drill on real sign photos.'),
        el('label', { class: 'field' }, el('span', {}, 'Continent'), mlyContinent),
        el('button', { class: 'btn', disabled: !mapillaryToken(), onclick: () => navigate(`#/drill/mly/${encodeURIComponent(mlyContinent.value)}`) }, 'Start'),
      ),
    ),
    el('h2', { style: 'margin-top:2.5rem' }, 'Clue categories'),
    el('p', { class: 'muted' }, 'Your decks grow from "Save clue" in games and the sandbox. Quiz accuracy: ', pct(accuracy(stats['Country quiz']))),
    el('div', { class: 'cat-list' }, ...CATEGORIES.map(categoryCard)),
    el('div', { class: 'row', style: 'margin-top:1.5rem' },
      el('button', { class: 'btn btn-small', onclick: exportClues }, 'Export my clues'),
      el('button', { class: 'btn btn-small', onclick: () => fileInput.click() }, 'Import clues'),
      fileInput,
    ),
  );
}
