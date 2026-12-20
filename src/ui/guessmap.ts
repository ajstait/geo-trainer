import type { LatLng } from '../geo/distance';
import type { Maps } from '../maps/google';
import { el } from './dom';
import { baseMap, pin } from './mapstyle';
import { isTouch } from './touch';

/**
 * Guess map. With a mouse: a corner map that grows on hover.
 * On a phone: a "Map" button that opens a bottom sheet, so Street View keeps the screen.
 */
export function createGuessMap(maps: Maps, onGuess: (p: LatLng) => void): { el: HTMLElement; getPin: () => LatLng | null } {
  const touch = isTouch();
  const mapEl = el('div', { class: 'gmap' });
  const button = el('button', { class: 'btn btn-primary', disabled: true }, touch ? 'Tap the map to drop a pin' : 'Click the map to drop a pin');
  const close = el('button', { class: 'btn sheet-close', 'aria-label': 'Hide the map and keep looking' }, 'Keep looking');
  const box = el('div', { class: `guess${touch ? ' touch' : ''}` }, mapEl, el('div', { class: 'guess-actions' }, touch ? close : null, button));
  const toggle = el('button', { class: 'btn btn-primary map-fab', 'aria-expanded': 'false' }, 'Map');
  const setOpen = (open: boolean) => {
    box.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.hidden = open;
  };
  toggle.addEventListener('click', () => setOpen(true));
  close.addEventListener('click', () => setOpen(false));

  const map = baseMap(mapEl, maps, { draggableCursor: 'crosshair', gestureHandling: 'greedy', zoomControl: !touch });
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
    toggle.textContent = 'Map (pinned)';
  });
  button.addEventListener('click', () => current && onGuess(current));
  return { el: touch ? el('div', { class: 'guess-wrap' }, box, toggle) : box, getPin: () => current };
}
