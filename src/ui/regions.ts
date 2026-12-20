import { COUNTRIES, CONTINENTS } from '../game/countries';
import type { RegionFilter } from '../game/sampler';
import { el } from './dom';

export const regionToValue = (r: RegionFilter): string =>
  r.kind === 'world' ? 'world' : r.kind === 'continent' ? `c:${r.continent}` : `k:${r.code}`;

export function valueToRegion(v: string): RegionFilter {
  if (v.startsWith('c:')) {
    const continent = CONTINENTS.find((c) => c === v.slice(2));
    if (continent) return { kind: 'continent', continent };
  }
  if (v.startsWith('k:') && COUNTRIES.some((c) => c.code === v.slice(2))) return { kind: 'country', code: v.slice(2) };
  return { kind: 'world' };
}

export function regionLabel(r: RegionFilter): string {
  if (r.kind === 'world') return 'World';
  if (r.kind === 'continent') return r.continent;
  return COUNTRIES.find((c) => c.code === r.code)?.name ?? r.code;
}

/** <select> of World / continents / countries. */
export function regionSelect(current: RegionFilter, opts: { includeWorld?: boolean; countriesOnly?: boolean } = {}): HTMLSelectElement {
  const sel = el('select', { class: 'input' });
  if (!opts.countriesOnly) {
    if (opts.includeWorld !== false) sel.append(el('option', { value: 'world' }, 'World'));
    const cg = el('optgroup', { label: 'Continents' });
    CONTINENTS.forEach((c) => cg.append(el('option', { value: `c:${c}` }, c)));
    sel.append(cg);
  }
  const kg = el('optgroup', { label: 'Countries' });
  [...COUNTRIES].sort((a, b) => a.name.localeCompare(b.name)).forEach((c) => kg.append(el('option', { value: `k:${c.code}` }, c.name)));
  sel.append(kg);
  sel.value = regionToValue(current);
  if (!sel.value) sel.selectedIndex = 0;
  return sel;
}
