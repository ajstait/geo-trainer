export type View = (root: HTMLElement, params: string[]) => void | (() => void);

const routes: [RegExp, View][] = [];
let cleanup: void | (() => void);

export function addRoute(pattern: RegExp, view: View): void {
  routes.push([pattern, view]);
}

export function navigate(hash: string): void {
  if (location.hash === hash) render();
  else location.hash = hash;
}

export function render(): void {
  const root = document.getElementById('app')!;
  if (typeof cleanup === 'function') cleanup();
  cleanup = undefined;
  root.replaceChildren();
  const hash = location.hash.replace(/^#/, '') || '/';
  for (const [re, view] of routes) {
    const m = hash.match(re);
    if (m) {
      cleanup = view(root, m.slice(1).map(decodeURIComponent));
      return;
    }
  }
  navigate('#/');
}

export function startRouter(): void {
  window.addEventListener('hashchange', render);
  render();
}
