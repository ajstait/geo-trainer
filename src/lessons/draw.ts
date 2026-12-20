import type { Drawing } from './types';

const INK = '#23262a';
const SKY = '#cfe0ea';
const GRASS = '#9fb27a';
const SW = 'stroke="#23262a" stroke-width="3" stroke-linejoin="round"';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const wrap = (body: string, label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${esc(label)}">${body}</svg>`;

/** Ground strip used behind roadside objects. */
const verge = `<rect x="0" y="0" width="200" height="150" fill="${SKY}"/><rect x="0" y="150" width="200" height="50" fill="${GRASS}"/><line x1="0" y1="150" x2="200" y2="150" stroke="${INK}" stroke-width="2"/>`;

function bollard(d: Extract<Drawing, { kind: 'bollard' }>): string {
  const x = 80, w = 40, top = 34, bottom = 170;
  const parts = [verge, `<path d="M${x} ${bottom} V${top + 8} Q${x + w / 2} ${top - 6} ${x + w} ${top + 8} V${bottom} Z" fill="${d.body}" ${SW}/>`];
  if (d.cap) parts.push(`<path d="M${x} 70 V${top + 8} Q${x + w / 2} ${top - 6} ${x + w} ${top + 8} V70 Z" fill="${d.cap}" ${SW}/>`);
  if (d.band?.at === 'top') parts.push(`<rect x="${x}" y="48" width="${w}" height="26" fill="${d.band.color}" ${SW}/>`);
  if (d.band?.at === 'diagonal') parts.push(`<path d="M${x} 78 L${x + w} 58 V${top + 8} Q${x + w / 2} ${top - 6} ${x} ${top + 8} Z" fill="${d.band.color}" ${SW}/>`);
  const r = d.reflector;
  if (r?.shape === 'rect') parts.push(`<rect x="${x + 12}" y="52" width="16" height="18" rx="2" fill="${r.color}" ${SW}/>`);
  if (r?.shape === 'round') parts.push(`<circle cx="${x + 20}" cy="60" r="8" fill="${r.color}" ${SW}/>`);
  if (r?.shape === 'strip') parts.push(`<rect x="${x + 15}" y="46" width="10" height="34" rx="2" fill="${r.color}" ${SW}/>`);
  return parts.join('');
}

function sign(d: Extract<Drawing, { kind: 'sign' }>): string {
  const post = `<rect x="95" y="120" width="10" height="70" fill="#9aa0a4" ${SW}/>`;
  const shapes = {
    triangle: { outer: '100,22 176,150 24,150', inner: '100,46 156,140 44,140', ty: 124, size: 46 },
    invtriangle: { outer: '24,28 176,28 100,156', inner: '42,38 158,38 100,138', ty: 78, size: 22 },
    diamond: { outer: '100,18 182,100 100,182 18,100', inner: '100,30 170,100 100,170 30,100', ty: 118, size: 52 },
  }[d.shape];
  const fillOuter = d.shape === 'diamond' ? d.border : d.border;
  const fillInner = d.fill;
  const symbol = d.symbol
    ? `<text x="100" y="${shapes.ty}" text-anchor="middle" font-family="Overpass Variable, sans-serif" font-weight="800" font-size="${d.symbol.length > 2 ? shapes.size : shapes.size}" fill="${d.symbolColor ?? INK}">${esc(d.symbol)}</text>`
    : '';
  const bg = `<rect x="0" y="0" width="200" height="200" fill="${SKY}"/>`;
  return bg + post + `<polygon points="${shapes.outer}" fill="${fillOuter}" ${SW}/>` + `<polygon points="${shapes.inner}" fill="${fillInner}"/>` + symbol;
}

function soil(d: Extract<Drawing, { kind: 'soil' }>): string {
  const tufts = Array.from({ length: 9 }, (_, i) => `<path d="M${10 + i * 22} 96 q4 -14 8 0 q4 -10 8 0" fill="${d.ground}" stroke="${INK}" stroke-width="2"/>`).join('');
  const rocks = d.rocks ? [30, 70, 130, 165].map((x, i) => `<ellipse cx="${x}" cy="${150 + (i % 2) * 18}" rx="12" ry="7" fill="${INK}"/>`).join('') : '';
  return `<rect width="200" height="200" fill="${SKY}"/>`
    + `<rect x="0" y="90" width="200" height="40" fill="${d.ground}"/>${tufts}`
    + `<path d="M0 130 H200 V200 H0 Z" fill="${d.soil}"/>`
    + `<path d="M70 200 L95 130 H105 L130 200 Z" fill="${d.soil}" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/>`
    + `<line x1="0" y1="130" x2="200" y2="130" stroke="${INK}" stroke-width="2"/>` + rocks
    + `<rect x="0" y="0" width="200" height="200" fill="none" ${SW}/>`;
}

/** Road seen from above-ish, getting narrower towards the top. */
const roadShape = (fill: string) => `<rect width="200" height="200" fill="${GRASS}"/><path d="M40 0 H160 L200 200 H0 Z" fill="${fill}" ${SW}/>`;

function crossing(d: Extract<Drawing, { kind: 'crossing' }>): string {
  const parts = [roadShape(d.road)];
  const y0 = 92, y1 = 140;
  if (d.style === 'zebra') {
    for (let i = 0; i < 7; i++) {
      const xa = 30 + i * 21;
      parts.push(`<path d="M${xa} ${y0} h12 l2 ${y1 - y0} h-14 Z" fill="${d.stripes[i % d.stripes.length]}"/>`);
    }
  } else {
    parts.push(`<rect x="20" y="${y0}" width="160" height="6" fill="${d.stripes[0]}"/><rect x="16" y="${y1}" width="168" height="6" fill="${d.stripes[0]}"/>`);
  }
  if (d.zigzag) {
    const zz = (x: number) => `<polyline points="${Array.from({ length: 6 }, (_, i) => `${x + (i % 2) * 8},${150 + i * 9}`).join(' ')}" fill="none" stroke="${d.zigzag}" stroke-width="3"/>`;
    parts.push(zz(24), zz(166));
  }
  if (d.beacons) {
    const beacon = (x: number) => `<rect x="${x}" y="40" width="8" height="90" fill="#f6f6f0" ${SW}/>`
      + [50, 70, 90, 110].map((y) => `<rect x="${x}" y="${y}" width="8" height="10" fill="${INK}"/>`).join('')
      + `<circle cx="${x + 4}" cy="32" r="12" fill="#ffb020" ${SW}/>`;
    parts.push(beacon(8), beacon(184));
  }
  return parts.join('');
}

function barrier(d: Extract<Drawing, { kind: 'barrier' }>): string {
  const posts = [30, 85, 140, 195].map((x) => `<rect x="${x - 4}" y="${d.style === 'cable' ? 80 : 95}" width="8" height="${d.style === 'cable' ? 75 : 60}" fill="${d.post}" ${SW}/>`).join('');
  const parts = [verge, posts];
  if (d.style === 'wbeam' || d.style === 'underrail') {
    parts.push(`<rect x="0" y="92" width="200" height="30" fill="${d.color}" ${SW}/><line x1="0" y1="102" x2="200" y2="102" stroke="${INK}" stroke-width="2"/><line x1="0" y1="112" x2="200" y2="112" stroke="${INK}" stroke-width="2"/>`);
  }
  if (d.style === 'underrail') parts.push(`<rect x="0" y="132" width="200" height="14" fill="${d.color}" ${SW}/>`);
  if (d.style === 'cable') {
    parts.push([88, 100, 112, 124].map((y) => `<line x1="0" y1="${y}" x2="200" y2="${y}" stroke="${d.color}" stroke-width="3"/><line x1="0" y1="${y + 2}" x2="200" y2="${y + 2}" stroke="${INK}" stroke-width="1"/>`).join(''));
  }
  return parts.join('');
}

function pole(d: Extract<Drawing, { kind: 'pole' }>): string {
  const parts = [verge];
  if (d.style === 'holed') {
    parts.push(`<path d="M88 170 L94 14 H106 L112 170 Z" fill="${d.color}" ${SW}/>`);
    for (let y = 30; y < 160; y += 18) parts.push(`<ellipse cx="100" cy="${y}" rx="3" ry="6" fill="${INK}"/>`);
    parts.push(`<line x1="70" y1="24" x2="130" y2="24" ${SW}/>`);
  }
  if (d.style === 'wood') {
    parts.push(`<rect x="94" y="14" width="12" height="156" fill="${d.color}" ${SW}/><rect x="62" y="26" width="76" height="8" fill="${d.color}" ${SW}/>`);
    parts.push(`<rect x="108" y="48" width="26" height="40" rx="6" fill="#9aa0a4" ${SW}/>`);
    parts.push(`<path d="M0 22 Q50 34 62 28 M138 28 Q160 34 200 22" fill="none" stroke="${INK}" stroke-width="2"/>`);
  }
  if (d.style === 'striped' || d.style === 'tangle') {
    parts.push(`<rect x="93" y="10" width="14" height="160" fill="${d.color}" ${SW}/>`);
  }
  if (d.style === 'striped') {
    parts.push(`<rect x="91" y="120" width="18" height="40" fill="#ffc72c" ${SW}/>`);
    for (let y = 124; y < 160; y += 10) parts.push(`<path d="M91 ${y} l18 -6 v5 l-18 6 Z" fill="${INK}"/>`);
    for (let i = 0; i < 6; i++) parts.push(`<path d="M0 ${24 + i * 7} Q100 ${34 + i * 7} 200 ${24 + i * 7}" fill="none" stroke="${INK}" stroke-width="1.5"/>`);
    parts.push(`<rect x="107" y="40" width="20" height="26" rx="3" fill="#9aa0a4" ${SW}/>`);
  }
  if (d.style === 'tangle') {
    for (let i = 0; i < 14; i++) {
      const y = 30 + (i % 7) * 6;
      parts.push(`<path d="M0 ${y} C60 ${y + 30 - i * 2} 140 ${y - 10 + i * 3} 200 ${y + 4}" fill="none" stroke="${INK}" stroke-width="1.6"/>`);
    }
    parts.push(`<ellipse cx="100" cy="66" rx="22" ry="12" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="100" cy="72" rx="18" ry="9" fill="none" stroke="${INK}" stroke-width="2"/>`);
  }
  return parts.join('');
}

function roadlines(d: Extract<Drawing, { kind: 'roadlines' }>): string {
  const parts = [roadShape(d.road)];
  const centre = (offset: number) => d.centre.dashed
    ? Array.from({ length: 6 }, (_, i) => `<rect x="${98 + offset}" y="${8 + i * 33}" width="4" height="18" fill="${d.centre.color}"/>`).join('')
    : `<rect x="${98 + offset}" y="0" width="4" height="200" fill="${d.centre.color}"/>`;
  parts.push(d.centre.double ? centre(-4) + centre(4) : centre(0));
  if (d.edge) {
    const dash = d.edge.dashed ? ' stroke-dasharray="14 10"' : '';
    parts.push(`<line x1="50" y1="0" x2="16" y2="200" stroke="${d.edge.color}" stroke-width="4"${dash}/><line x1="150" y1="0" x2="184" y2="200" stroke="${d.edge.color}" stroke-width="4"${dash}/>`);
  }
  return parts.join('');
}

export function drawSvg(d: Drawing): string {
  switch (d.kind) {
    case 'bollard': return wrap(bollard(d), 'Bollard drawing');
    case 'sign': return wrap(sign(d), 'Road sign drawing');
    case 'soil': return wrap(soil(d), 'Soil colour drawing');
    case 'crossing': return wrap(crossing(d), 'Pedestrian crossing drawing');
    case 'barrier': return wrap(barrier(d), 'Crash barrier drawing');
    case 'pole': return wrap(pole(d), 'Utility pole drawing');
    case 'roadlines': return wrap(roadlines(d), 'Road lines drawing');
  }
}
