import { countryName } from '../game/countries';
import { getContext } from '../maps/context';
import { createPanorama, currentPov } from '../maps/google';
import { load, save } from '../storage';
import { el } from './dom';
import { baseMap, pin } from './mapstyle';
import { regionSelect } from './regions';
import { navigate } from './router';
import { openSaveClue } from './saveclue';
import { shell } from './shell';
import { errorOverlay, loadingOverlay } from './states';

export function sandboxView(root: HTMLElement, [code]: string[]): () => void {
  let alive = true;
  const page = shell(root);
  const wrap = el('div', { class: 'sandbox' });
  page.replaceWith(wrap);
  const panoEl = el('div', { class: 'pano' });
  const reveal = el('div');
  const picker = regionSelect({ kind: 'country', code }, { countriesOnly: true });
  picker.addEventListener('change', () => navigate(`#/sandbox/${picker.value.slice(2)}`));
  const notes = el('textarea', { class: 'input', placeholder: `What gives ${countryName(code)} away?` });
  notes.value = load<string>(`notes:${code}`, '');
  notes.addEventListener('input', () => save(`notes:${code}`, notes.value));
  let pano: google.maps.StreetViewPanorama | null = null;
  let current: { panoId: string; location: { lat: number; lng: number } } | null = null;

  const load_ = async () => {
    panoEl.replaceChildren(loadingOverlay(`Finding a road in ${countryName(code)}…`));
    reveal.replaceChildren();
    try {
      const ctx = await getContext();
      const loc = await ctx.next({ kind: 'country', code });
      if (!alive) return;
      current = loc;
      panoEl.replaceChildren();
      pano = createPanorama(panoEl, ctx.maps, { panoId: loc.panoId, allowMove: true });
      pano.addListener('pano_changed', () => {
        const id = pano!.getPano();
        const ll = pano!.getPosition();
        if (id && ll) current = { panoId: id, location: { lat: ll.lat(), lng: ll.lng() } };
      });
    } catch (err) {
      if (alive) panoEl.replaceChildren(errorOverlay(err, load_));
    }
  };

  const showReveal = async () => {
    if (!current) return;
    const { maps } = await getContext();
    const mini = el('div', { class: 'mini' });
    reveal.replaceChildren(mini, el('p', { class: 'muted' }, `${current.location.lat.toFixed(4)}, ${current.location.lng.toFixed(4)}`));
    const map = baseMap(mini, maps, { center: current.location, zoom: 6 });
    pin(maps, map, current.location, 'truth');
  };

  wrap.append(panoEl, el('aside', { class: 'side' },
    el('h2', {}, `Sandbox: ${countryName(code)}`),
    el('label', { class: 'field' }, el('span', {}, 'Country'), picker),
    el('div', { class: 'row' },
      el('button', { class: 'btn btn-primary', onclick: load_ }, 'Somewhere else'),
      el('button', { class: 'btn', onclick: showReveal }, 'Show me where'),
      el('button', { class: 'btn', onclick: () => pano && current && openSaveClue({ panoId: current.panoId, pov: currentPov(pano), country: code }) }, 'Save clue'),
    ),
    reveal,
    el('label', { class: 'field' }, el('span', {}, 'Your notes (saved as you type)'), notes),
  ));
  load_();
  return () => { alive = false; };
}
