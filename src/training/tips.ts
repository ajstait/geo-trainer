import type { Category } from './packs';

export type Tip = { countries: string[]; tip: string };

/** Starter study notes. Short and well established; grow your own via My Clues. */
export const TIPS: Record<Category, Tip[]> = {
  'Road signs': [
    { countries: ['SE', 'FI', 'IS', 'PL'], tip: 'Warning triangles with a yellow background and red border.' },
    { countries: ['US', 'CA', 'MX', 'AU', 'NZ', 'IE', 'JP'], tip: 'Warning signs are yellow diamonds.' },
    { countries: ['GB'], tip: 'Speed limits and distances in miles; white triangle warning signs with red border.' },
    { countries: ['US', 'GB'], tip: 'Speed limit in mph (US: rectangular white "SPEED LIMIT" signs).' },
    { countries: ['TH', 'KH', 'IL', 'AE', 'GR', 'RU', 'UA', 'BG', 'RS', 'MN', 'KR', 'JP', 'TW'], tip: 'Non-Latin scripts narrow it fast: Thai, Khmer, Hebrew, Arabic, Greek, Cyrillic, Mongolian Cyrillic, Hangul, Japanese kana, traditional Chinese.' },
  ],
  'Motorway signs': [
    { countries: ['DE', 'FR', 'NL', 'ES', 'GB'], tip: 'Motorway direction signs are blue.' },
    { countries: ['IT', 'CH'], tip: 'Motorway signs are green (Italy uses blue for ordinary roads).' },
    { countries: ['FR', 'GB'], tip: 'Primary (non-motorway) route signs are green.' },
    { countries: ['US', 'CA', 'JP', 'AU', 'NZ'], tip: 'Freeway/expressway guide signs are green.' },
  ],
  Bollards: [
    { countries: ['FR'], tip: 'White bollard with a red band near the top.' },
    { countries: ['DE'], tip: 'White bollard with a black band and a small rectangular reflector.' },
    { countries: ['PL'], tip: 'White bollard with a red band and a white reflector.' },
  ],
  Lampposts: [],
  'Crash barriers': [
    { countries: ['JP'], tip: 'White-painted guardrails.' },
  ],
  'Zebra crossings': [
    { countries: ['CH'], tip: 'Yellow zebra crossings.' },
    { countries: ['GB', 'IE'], tip: 'Belisha beacons: amber globes on striped poles.' },
  ],
  'Soil colour': [
    { countries: ['BR'], tip: 'Deep red-orange earth.' },
    { countries: ['IS'], tip: 'Black volcanic gravel.' },
  ],
  'Utility poles': [
    { countries: ['HU', 'RO'], tip: 'Concrete poles with rows of holes up the post.' },
    { countries: ['JP'], tip: 'Dense overhead wiring; poles often carry yellow-and-black striped guards.' },
    { countries: ['US', 'CA'], tip: 'Wooden poles with grey cylindrical transformers.' },
  ],
  'Road markings': [
    { countries: ['US', 'CA', 'MX', 'NO', 'FI', 'BR', 'AR', 'CL'], tip: 'Yellow centre lines.' },
    { countries: ['ZA', 'BW'], tip: 'Yellow edge lines on rural roads.' },
    { countries: ['GB', 'IE', 'FR', 'DE', 'IT', 'ES'], tip: 'White centre lines.' },
  ],
  'Licence plates': [
    { countries: ['FR', 'DE', 'IT', 'ES', 'PT', 'BE', 'IE', 'PL', 'NL'], tip: 'EU plates have a blue strip on the left.' },
    { countries: ['NL', 'IL'], tip: 'Yellow plates front and back.' },
    { countries: ['GB'], tip: 'White plate at the front, yellow at the back.' },
  ],
  Scenery: [
    { countries: ['IS'], tip: 'Treeless volcanic landscapes, moss-covered lava fields.' },
    { countries: ['MN', 'KZ', 'KG'], tip: 'Vast open steppe with few fences or trees.' },
  ],
  Other: [
    { countries: ['GB', 'IE', 'JP', 'AU', 'NZ', 'ZA', 'BW', 'LS', 'SZ', 'KE', 'UG', 'IN', 'BD', 'LK', 'TH', 'MY', 'ID'], tip: 'Traffic drives on the left.' },
  ],
};
