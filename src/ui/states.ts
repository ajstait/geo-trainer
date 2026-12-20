import { MissingKeyError } from '../maps/google';
import { el } from './dom';
import { setupNotice } from './home';

export function loadingOverlay(text: string): HTMLElement {
  return el('div', { class: 'overlay' }, el('div', { role: 'status' }, el('div', { class: 'road-loader', 'aria-hidden': 'true' }), el('p', {}, text)));
}

/** Friendly error with an optional retry; missing key gets the setup instructions. */
export function errorOverlay(err: unknown, retry?: () => void): HTMLElement {
  if (err instanceof MissingKeyError) {
    return el('div', { class: 'overlay' }, el('div', { style: 'max-width:560px;text-align:left' }, setupNotice(),
      el('p', {}, el('a', { class: 'btn', href: '#/' }, 'Back to the start'))));
  }
  const msg = err instanceof Error ? err.message : String(err);
  return el('div', { class: 'overlay' }, el('div', {},
    el('h2', {}, 'Road closed'),
    el('p', { class: 'muted' }, msg),
    el('div', { class: 'row', style: 'justify-content:center' },
      retry ? el('button', { class: 'btn btn-primary', onclick: retry }, 'Try again') : null,
      el('a', { class: 'btn', href: '#/' }, 'Back to the start'),
    ),
  ));
}
