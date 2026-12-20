import { MissingKeyError } from '../maps/google';
import { el } from './dom';
import { setupNotice } from './home';

export function loadingOverlay(text: string): HTMLElement {
  return el('div', { class: 'overlay' }, el('div', {}, el('div', { class: 'spinner' }), el('p', {}, text)));
}

/** Friendly error with an optional retry; missing key gets the setup instructions. */
export function errorOverlay(err: unknown, retry?: () => void): HTMLElement {
  if (err instanceof MissingKeyError) {
    return el('div', { class: 'overlay' }, el('div', { style: 'max-width:560px;text-align:left' }, setupNotice(),
      el('p', {}, el('a', { href: '#/' }, '← Home'))));
  }
  const msg = err instanceof Error ? err.message : String(err);
  return el('div', { class: 'overlay' }, el('div', {},
    el('h3', {}, 'Something went wrong'),
    el('p', { class: 'muted' }, msg),
    el('div', { class: 'row', style: 'justify-content:center' },
      retry ? el('button', { class: 'btn btn-primary', onclick: retry }, 'Try again') : null,
      el('a', { class: 'btn', href: '#/' }, 'Home'),
    ),
  ));
}
