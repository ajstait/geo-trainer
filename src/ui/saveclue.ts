import { COUNTRIES } from '../game/countries';
import type { Pov } from '../maps/google';
import { CATEGORIES } from '../training/packs';
import { saveMyClue } from '../training/myclues';
import { el } from './dom';

/** Modal to save the current Street View as a clue in a personal deck. */
export function openSaveClue(ctx: { panoId: string; pov: Pov; country: string }): void {
  const category = el('select', { class: 'input' }, ...CATEGORIES.map((c) => el('option', { value: c }, c)));
  const country = el('select', { class: 'input' },
    ...[...COUNTRIES].sort((a, b) => a.name.localeCompare(b.name)).map((c) => el('option', { value: c.code }, c.name)));
  country.value = ctx.country;
  const note = el('textarea', { class: 'input', placeholder: 'What gives it away? e.g. "white bollard, red band"' });
  const close = () => back.remove();
  const back = el('div', { class: 'modal-back', onclick: (e: Event) => e.target === back && close() },
    el('div', { class: 'modal' },
      el('h3', {}, 'Save this view as a clue'),
      el('p', { class: 'muted' }, 'Point the camera at the clue first. The exact view is saved.'),
      el('label', { class: 'field' }, el('span', {}, 'Category'), category),
      el('label', { class: 'field' }, el('span', {}, 'Country'), country),
      el('label', { class: 'field' }, el('span', {}, 'Note'), note),
      el('div', { class: 'row' },
        el('button', { class: 'btn btn-primary', onclick: () => {
          saveMyClue({ category: category.value, country: country.value, note: note.value.trim(), source: { type: 'pano', panoId: ctx.panoId, ...ctx.pov } });
          close();
          toast('Clue saved to My Clues');
        } }, 'Save clue'),
        el('button', { class: 'btn', onclick: close }, 'Cancel'),
      ),
    ),
  );
  document.body.append(back);
  note.focus();
}

export function toast(msg: string): void {
  const t = el('div', { class: 'chip', style: 'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:200' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), 2200);
}
