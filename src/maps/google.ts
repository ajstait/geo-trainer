import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import type { LatLng } from '../geo/distance';
import type { PanoLookup } from '../game/sampler';

export type Maps = typeof google.maps;

export class MissingKeyError extends Error {
  constructor() {
    super('No Google Maps API key configured');
    this.name = 'MissingKeyError';
  }
}

export const apiKey = (): string => (import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim();

let loading: Promise<Maps> | null = null;
const authListeners = new Set<() => void>();
let authFailed = false;

/** Google calls this global when the key is rejected (bad key, API not enabled, referrer blocked). */
(window as unknown as { gm_authFailure: () => void }).gm_authFailure = () => {
  authFailed = true;
  authListeners.forEach((fn) => fn());
};

export function onAuthFailure(fn: () => void): () => void {
  if (authFailed) fn();
  authListeners.add(fn);
  return () => authListeners.delete(fn);
}

export function loadMaps(): Promise<Maps> {
  if (!apiKey()) return Promise.reject(new MissingKeyError());
  loading ??= (async () => {
    setOptions({ key: apiKey(), v: 'weekly' });
    await Promise.all([importLibrary('maps'), importLibrary('streetView'), importLibrary('geometry')]);
    return google.maps;
  })();
  return loading;
}

export function googlePanoLookup(maps: Maps): PanoLookup {
  const service = new maps.StreetViewService();
  return async (p: LatLng, radiusM: number) => {
    try {
      const { data } = await service.getPanorama({
        location: p,
        radius: radiusM,
        preference: maps.StreetViewPreference.NEAREST,
        sources: [maps.StreetViewSource.GOOGLE, maps.StreetViewSource.OUTDOOR],
      });
      const loc = data.location;
      if (!loc?.pano || !loc.latLng) return null;
      return { panoId: loc.pano, location: { lat: loc.latLng.lat(), lng: loc.latLng.lng() } };
    } catch {
      return null; // ZERO_RESULTS and friends
    }
  };
}

export type Pov = { heading: number; pitch: number; zoom: number };

export function createPanorama(
  el: HTMLElement,
  maps: Maps,
  opts: { panoId: string; allowMove: boolean; pov?: Pov },
): google.maps.StreetViewPanorama {
  const pano = new maps.StreetViewPanorama(el, {
    pano: opts.panoId,
    pov: opts.pov ? { heading: opts.pov.heading, pitch: opts.pov.pitch } : { heading: Math.random() * 360, pitch: 0 },
    zoom: opts.pov?.zoom ?? 0,
    addressControl: false,
    showRoadLabels: false,
    fullscreenControl: false,
    enableCloseButton: false,
    motionTracking: false,
    motionTrackingControl: false,
    clickToGo: opts.allowMove,
    linksControl: opts.allowMove,
    disableDefaultUI: false,
    // Phones pinch to zoom and drag to look; the on-screen buttons just cover the view there.
    panControl: !matchMedia('(hover: none)').matches,
    zoomControl: !matchMedia('(hover: none)').matches,
  });
  if (!opts.allowMove) {
    // Block arrow-key movement while still allowing look-around with the mouse.
    el.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'w', 's', 'W', 'S'].includes(e.key)) e.stopPropagation();
    }, true);
  }
  return pano;
}

export function currentPov(pano: google.maps.StreetViewPanorama): Pov {
  const p = pano.getPov();
  return { heading: p.heading ?? 0, pitch: p.pitch ?? 0, zoom: pano.getZoom() ?? 0 };
}
