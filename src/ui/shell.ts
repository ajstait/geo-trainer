import { el } from './dom';

/** Page frame with top navigation, for non-fullscreen views. */
export function shell(root: HTMLElement, ...content: (Node | null)[]): HTMLElement {
  const main = el('div', { class: 'page' });
  content.forEach((c) => c && main.append(c));
  root.append(
    el('div', { class: 'topbar' },
      el('a', { class: 'brand', href: '#/' }, 'Geo Trainer'),
      el('nav', {},
        el('a', { href: '#/play' }, 'Play'),
        el('a', { href: '#/train' }, 'Training'),
        el('a', { href: '#/stats' }, 'Stats'),
      ),
    ),
    main,
  );
  return main;
}
