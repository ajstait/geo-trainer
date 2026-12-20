import { el } from './dom';

/** Page frame with the top-bar lane, for non-fullscreen views. */
export function shell(root: HTMLElement, ...content: (Node | null)[]): HTMLElement {
  const main = el('div', { class: 'page' });
  content.forEach((c) => c && main.append(c));
  const here = location.hash;
  const link = (href: string, text: string) =>
    el('a', { href, 'aria-current': here.startsWith(href) || (href === '#/train' && /^#\/(drill|sandbox)/.test(here)) ? 'page' : undefined }, text);
  root.append(
    el('div', { class: 'topbar' },
      el('a', { class: 'brand', href: '#/' }, el('span', { class: 'shield', 'aria-hidden': 'true' }, 'GT'), el('span', { class: 'brand-name' }, 'Geo Trainer')),
      el('nav', {}, link('#/play', 'Play'), link('#/train', 'Training'), link('#/stats', 'Logbook')),
    ),
    main,
  );
  return main;
}
