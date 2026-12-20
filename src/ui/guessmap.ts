import type { LatLng } from '../geo/distance';
import type { Maps } from '../maps/google';
import { el } from './dom';
import { baseMap, pin } from './mapstyle';

/** Corner map that grows on hover; click to place a single pin. */
export function createGuessMap(maps: Maps, onGuess: (p: LatLng) => void): { el: HTMLElement; getPin: () => LatLng | null } {
  const mapEl = el('div', { class: 'gmap' });
  const button = el('button', { class: 'btn btn-primary', disabled: true }, 'Click the map to drop a pin');
  const box = el('div', { class: 'guess' }, mapEl, button);
  const map = baseMap(mapEl, maps, { draggableCursor: 'crosshair' });
  let marker: google.maps.Marker | null = null;
  let current: LatLng | null = null;

  map.addListener('click', (e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return;
    current = { lat: e.latLng.lat(), lng: e.latLng.lng() };
    if (marker) marker.setPosition(current);
    else marker = pin(maps, map, current, 'guess');
    button.disabled = false;
    button.textContent = 'Guess here';
    box.classList.add('pinned');
  });
  button.addEventListener('click', () => current && onGuess(current));
  return { el: box, getPin: () => current };
}
