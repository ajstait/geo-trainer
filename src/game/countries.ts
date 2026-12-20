export type Continent = 'Europe' | 'Asia' | 'Africa' | 'North America' | 'South America' | 'Oceania';

export const CONTINENTS: Continent[] = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'];

export type Country = {
  code: string; // ISO 3166-1 alpha-2
  numeric: string; // ISO 3166-1 numeric, matches world-atlas ids
  name: string;
  continent: Continent;
  weight: number; // relative chance of being picked, roughly by road coverage
  bbox: [south: number, west: number, north: number, east: number]; // where most coverage is
};

// prettier-ignore
export const COUNTRIES: Country[] = [
  { code: 'US', numeric: '840', name: 'United States', continent: 'North America', weight: 10, bbox: [25, -124.7, 49, -67] },
  { code: 'CA', numeric: '124', name: 'Canada', continent: 'North America', weight: 4, bbox: [42, -140, 60, -52] },
  { code: 'MX', numeric: '484', name: 'Mexico', continent: 'North America', weight: 4, bbox: [14.5, -117, 32.7, -86.7] },
  { code: 'BR', numeric: '076', name: 'Brazil', continent: 'South America', weight: 6, bbox: [-33.7, -73.9, 5.2, -34.8] },
  { code: 'AR', numeric: '032', name: 'Argentina', continent: 'South America', weight: 3, bbox: [-55, -73.5, -21.8, -53.6] },
  { code: 'CL', numeric: '152', name: 'Chile', continent: 'South America', weight: 2, bbox: [-55, -75.6, -17.5, -66.4] },
  { code: 'CO', numeric: '170', name: 'Colombia', continent: 'South America', weight: 2, bbox: [-4.2, -79, 12.5, -66.9] },
  { code: 'PE', numeric: '604', name: 'Peru', continent: 'South America', weight: 2, bbox: [-18.3, -81.3, -0.1, -68.7] },
  { code: 'EC', numeric: '218', name: 'Ecuador', continent: 'South America', weight: 1, bbox: [-5, -81, 1.5, -75.2] },
  { code: 'UY', numeric: '858', name: 'Uruguay', continent: 'South America', weight: 1, bbox: [-35, -58.4, -30.1, -53.1] },
  { code: 'BO', numeric: '068', name: 'Bolivia', continent: 'South America', weight: 1, bbox: [-22.9, -69.6, -9.7, -57.5] },
  { code: 'GB', numeric: '826', name: 'United Kingdom', continent: 'Europe', weight: 3, bbox: [50, -6.4, 58.7, 1.8] },
  { code: 'IE', numeric: '372', name: 'Ireland', continent: 'Europe', weight: 1, bbox: [51.4, -10.5, 55.4, -6] },
  { code: 'FR', numeric: '250', name: 'France', continent: 'Europe', weight: 4, bbox: [42.3, -4.8, 51.1, 8.2] },
  { code: 'ES', numeric: '724', name: 'Spain', continent: 'Europe', weight: 3, bbox: [36, -9.3, 43.8, 3.3] },
  { code: 'PT', numeric: '620', name: 'Portugal', continent: 'Europe', weight: 1, bbox: [37, -9.5, 42.2, -6.2] },
  { code: 'DE', numeric: '276', name: 'Germany', continent: 'Europe', weight: 2, bbox: [47.3, 5.9, 55, 15] },
  { code: 'IT', numeric: '380', name: 'Italy', continent: 'Europe', weight: 3, bbox: [36.6, 6.6, 47.1, 18.5] },
  { code: 'NL', numeric: '528', name: 'Netherlands', continent: 'Europe', weight: 1, bbox: [50.75, 3.4, 53.5, 7.2] },
  { code: 'BE', numeric: '056', name: 'Belgium', continent: 'Europe', weight: 1, bbox: [49.5, 2.5, 51.5, 6.4] },
  { code: 'CH', numeric: '756', name: 'Switzerland', continent: 'Europe', weight: 1, bbox: [45.8, 5.9, 47.8, 10.5] },
  { code: 'AT', numeric: '040', name: 'Austria', continent: 'Europe', weight: 1, bbox: [46.4, 9.5, 49, 17.2] },
  { code: 'PL', numeric: '616', name: 'Poland', continent: 'Europe', weight: 2, bbox: [49, 14.1, 54.8, 24.1] },
  { code: 'CZ', numeric: '203', name: 'Czechia', continent: 'Europe', weight: 1, bbox: [48.5, 12.1, 51.1, 18.9] },
  { code: 'SK', numeric: '703', name: 'Slovakia', continent: 'Europe', weight: 1, bbox: [47.7, 16.8, 49.6, 22.6] },
  { code: 'HU', numeric: '348', name: 'Hungary', continent: 'Europe', weight: 1, bbox: [45.7, 16.1, 48.6, 22.9] },
  { code: 'RO', numeric: '642', name: 'Romania', continent: 'Europe', weight: 2, bbox: [43.6, 20.3, 48.3, 29.7] },
  { code: 'BG', numeric: '100', name: 'Bulgaria', continent: 'Europe', weight: 1, bbox: [41.2, 22.4, 44.2, 28.6] },
  { code: 'GR', numeric: '300', name: 'Greece', continent: 'Europe', weight: 1, bbox: [34.8, 19.4, 41.8, 28.2] },
  { code: 'HR', numeric: '191', name: 'Croatia', continent: 'Europe', weight: 1, bbox: [42.4, 13.5, 46.6, 19.4] },
  { code: 'SI', numeric: '705', name: 'Slovenia', continent: 'Europe', weight: 1, bbox: [45.4, 13.4, 46.9, 16.6] },
  { code: 'RS', numeric: '688', name: 'Serbia', continent: 'Europe', weight: 1, bbox: [42.2, 18.8, 46.2, 23] },
  { code: 'DK', numeric: '208', name: 'Denmark', continent: 'Europe', weight: 1, bbox: [54.6, 8, 57.8, 12.7] },
  { code: 'NO', numeric: '578', name: 'Norway', continent: 'Europe', weight: 2, bbox: [58, 4.6, 71, 31] },
  { code: 'SE', numeric: '752', name: 'Sweden', continent: 'Europe', weight: 2, bbox: [55.3, 11, 69, 24.2] },
  { code: 'FI', numeric: '246', name: 'Finland', continent: 'Europe', weight: 2, bbox: [59.8, 20.6, 70, 31.6] },
  { code: 'EE', numeric: '233', name: 'Estonia', continent: 'Europe', weight: 1, bbox: [57.5, 21.8, 59.7, 28.2] },
  { code: 'LV', numeric: '428', name: 'Latvia', continent: 'Europe', weight: 1, bbox: [55.7, 21, 58.1, 28.2] },
  { code: 'LT', numeric: '440', name: 'Lithuania', continent: 'Europe', weight: 1, bbox: [53.9, 21, 56.5, 26.8] },
  { code: 'UA', numeric: '804', name: 'Ukraine', continent: 'Europe', weight: 2, bbox: [44.4, 22.1, 52.4, 40.2] },
  { code: 'TR', numeric: '792', name: 'Türkiye', continent: 'Asia', weight: 2, bbox: [36, 26, 42.1, 44.8] },
  { code: 'RU', numeric: '643', name: 'Russia', continent: 'Europe', weight: 4, bbox: [43, 27, 61, 60] },
  { code: 'IS', numeric: '352', name: 'Iceland', continent: 'Europe', weight: 1, bbox: [63.3, -24.5, 66.6, -13.5] },
  { code: 'JP', numeric: '392', name: 'Japan', continent: 'Asia', weight: 5, bbox: [31, 129.5, 45.5, 145.8] },
  { code: 'KR', numeric: '410', name: 'South Korea', continent: 'Asia', weight: 1, bbox: [34.3, 126.1, 38.6, 129.6] },
  { code: 'TW', numeric: '158', name: 'Taiwan', continent: 'Asia', weight: 1, bbox: [21.9, 120, 25.3, 122] },
  { code: 'TH', numeric: '764', name: 'Thailand', continent: 'Asia', weight: 3, bbox: [5.6, 97.3, 20.5, 105.6] },
  { code: 'MY', numeric: '458', name: 'Malaysia', continent: 'Asia', weight: 1, bbox: [1.2, 99.6, 6.7, 104.5] },
  { code: 'ID', numeric: '360', name: 'Indonesia', continent: 'Asia', weight: 3, bbox: [-8.8, 105, -5.9, 115.7] },
  { code: 'PH', numeric: '608', name: 'Philippines', continent: 'Asia', weight: 2, bbox: [5.5, 117, 18.6, 126.6] },
  { code: 'IN', numeric: '356', name: 'India', continent: 'Asia', weight: 3, bbox: [8, 68, 32, 89] },
  { code: 'BD', numeric: '050', name: 'Bangladesh', continent: 'Asia', weight: 1, bbox: [20.7, 88, 26.6, 92.7] },
  { code: 'LK', numeric: '144', name: 'Sri Lanka', continent: 'Asia', weight: 1, bbox: [5.9, 79.6, 9.8, 81.9] },
  { code: 'KH', numeric: '116', name: 'Cambodia', continent: 'Asia', weight: 1, bbox: [10.4, 102.3, 14.7, 107.6] },
  { code: 'IL', numeric: '376', name: 'Israel', continent: 'Asia', weight: 1, bbox: [29.5, 34.2, 33.3, 35.9] },
  { code: 'AE', numeric: '784', name: 'United Arab Emirates', continent: 'Asia', weight: 1, bbox: [22.6, 51.5, 26.1, 56.4] },
  { code: 'MN', numeric: '496', name: 'Mongolia', continent: 'Asia', weight: 1, bbox: [41.6, 87.7, 52.1, 119.9] },
  { code: 'KG', numeric: '417', name: 'Kyrgyzstan', continent: 'Asia', weight: 1, bbox: [39.2, 69.3, 43.3, 80.3] },
  { code: 'KZ', numeric: '398', name: 'Kazakhstan', continent: 'Asia', weight: 1, bbox: [40.6, 46.5, 55.4, 87.3] },
  { code: 'ZA', numeric: '710', name: 'South Africa', continent: 'Africa', weight: 3, bbox: [-34.8, 16.4, -22.1, 32.9] },
  { code: 'BW', numeric: '072', name: 'Botswana', continent: 'Africa', weight: 1, bbox: [-26.9, 20, -17.8, 29.4] },
  { code: 'KE', numeric: '404', name: 'Kenya', continent: 'Africa', weight: 1, bbox: [-4.7, 33.9, 5, 41.9] },
  { code: 'NG', numeric: '566', name: 'Nigeria', continent: 'Africa', weight: 1, bbox: [4.3, 2.7, 13.9, 14.7] },
  { code: 'GH', numeric: '288', name: 'Ghana', continent: 'Africa', weight: 1, bbox: [4.7, -3.3, 11.2, 1.2] },
  { code: 'SN', numeric: '686', name: 'Senegal', continent: 'Africa', weight: 1, bbox: [12.3, -17.5, 16.7, -11.4] },
  { code: 'TN', numeric: '788', name: 'Tunisia', continent: 'Africa', weight: 1, bbox: [30.2, 7.5, 37.5, 11.6] },
  { code: 'UG', numeric: '800', name: 'Uganda', continent: 'Africa', weight: 1, bbox: [-1.5, 29.6, 4.2, 35] },
  { code: 'RW', numeric: '646', name: 'Rwanda', continent: 'Africa', weight: 1, bbox: [-2.8, 28.9, -1.05, 30.9] },
  { code: 'LS', numeric: '426', name: 'Lesotho', continent: 'Africa', weight: 1, bbox: [-30.7, 27, -28.6, 29.5] },
  { code: 'SZ', numeric: '748', name: 'Eswatini', continent: 'Africa', weight: 1, bbox: [-27.3, 30.8, -25.7, 32.1] },
  { code: 'AU', numeric: '036', name: 'Australia', continent: 'Oceania', weight: 4, bbox: [-39, 113, -12, 154] },
  { code: 'NZ', numeric: '554', name: 'New Zealand', continent: 'Oceania', weight: 2, bbox: [-46.7, 166.4, -34.4, 178.6] },
];

const byCode = new Map(COUNTRIES.map((c) => [c.code, c]));
export const countryByCode = (code: string): Country | undefined => byCode.get(code);
export const countryName = (code: string): string => byCode.get(code)?.name ?? code;
