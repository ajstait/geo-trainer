import type { Maps } from '../maps/google';
import type { LatLng } from '../geo/distance';

/** Muted dark map so the pins stand out. */
export const DARK_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#1d2c3a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#a9b6bf' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0f1a24' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0b141c' }] },
  { featureType: 'administrative.country', elementType: 'geometry.stroke', stylers: [{ color: '#4f6a80' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2b4052' }] },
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
    backgroundColor: '#0b141c',
    ...opts,
  });
}

export function pin(maps: Maps, map: google.maps.Map, position: LatLng, kind: 'guess' | 'truth', label?: string): google.maps.Marker {
  return new maps.Marker({
    map,
    position,
    label: label ? { text: label, color: '#1b1206', fontWeight: '700', fontSize: '11px' } : undefined,
    icon: {
      path: maps.SymbolPath.CIRCLE,
      scale: label ? 10 : 8,
      fillColor: kind === 'guess' ? '#f2a541' : '#6cc68a',
      fillOpacity: 1,
      strokeColor: '#0f1a24',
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
    icons: [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, strokeColor: '#f3ead8', scale: 2 }, offset: '0', repeat: '10px' }],
  });
}
