/** True on phones and tablets, where there is no hover and fingers are the pointer. */
export const isTouch = (): boolean => typeof matchMedia === 'function' && matchMedia('(hover: none) and (pointer: coarse)').matches;

/** Calls back on a horizontal swipe (left = next, right = previous). */
export function onSwipe(target: HTMLElement, cb: (dir: 'left' | 'right') => void): void {
  let x0 = 0, y0 = 0;
  target.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  target.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) cb(dx < 0 ? 'left' : 'right');
  }, { passive: true });
}
