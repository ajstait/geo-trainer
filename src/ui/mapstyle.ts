import type { Maps } from '../maps/google';
import type { LatLng } from '../geo/distance';

/** Muted dark map so the pins stand out. */
export const DARK_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#3a3e42' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#c9cdd0' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#2e3134' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#24272a' }] },
  { featureType: 'administrative.country', elementType: 'geometry.stroke', stylers: [{ color: '#9aa0a4' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#4a4f54' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

export function baseMap(el: HTMLElement, maps: Maps, opts: google.maps.MapOptions = {}): google.maps.Map {
  return new maps.Map(el, {
    center: { lat: 20, lng: 0 },
    zoom: 1,
    minZoom: 1,
    disableDefaultUI: true,
    zoomControl: true,
    clickableIcons: false,
    styles: DARK_STYLE,
    backgroundColor: '#24272a',
    ...opts,
  });
}

export function pin(maps: Maps, map: google.maps.Map, position: LatLng, kind: 'guess' | 'truth', label?: string): google.maps.Marker {
  return new maps.Marker({
    map,
    position,
    label: label ? { text: label, color: '#f6f6f0', fontWeight: '700', fontSize: '11px' } : undefined,
    icon: {
      path: maps.SymbolPath.CIRCLE,
      scale: label ? 10 : 8,
      fillColor: kind === 'guess' ? '#ffc72c' : '#00a86b',
      fillOpacity: 1,
      strokeColor: '#2e3134',
      strokeWeight: 2,
    },
  });
}

export function line(maps: Maps, map: google.maps.Map, a: LatLng, b: LatLng): google.maps.Polyline {
  return new maps.Polyline({
    map,
    path: [a, b],
    geodesic: true,
    strokeOpacity: 0,
    icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, strokeColor: '#ffc72c', scale: 2 }, offset: '0', repeat: '10px' }],
  });
}
