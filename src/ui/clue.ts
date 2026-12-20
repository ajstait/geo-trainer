import type { Maps } from '../maps/google';
import { createPanorama } from '../maps/google';
import type { ClueSource } from '../training/packs';
import { el } from './dom';

/** Renders a clue (locked Street View or photo) into a container. */
export function renderClue(container: HTMLElement, source: ClueSource, maps: Maps | null, allowMove = false): void {
  container.replaceChildren();
  if (source.type === 'image') {
    container.append(el('img', { src: source.url, alt: 'Clue photo' }), el('span', { class: 'attr' }, source.attribution));
    return;
  }
  if (!maps) {
    container.append(el('p', { class: 'muted', style: 'padding:1rem' }, 'This clue needs Google Maps (add your API key).'));
    return;
  }
  const panoEl = el('div', { style: 'position:absolute;inset:0' });
  container.append(panoEl);
  createPanorama(panoEl, maps, { panoId: source.panoId, allowMove, pov: { heading: source.heading, pitch: source.pitch, zoom: source.zoom } });
}
