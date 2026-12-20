import { describe, it, expect, vi } from 'vitest';
import { mapillarySignItems } from './mapillary';
import type { Country } from '../game/countries';

const fr = { code: 'FR', name: 'France', bbox: [42, -4, 51, 8] } as Country;
const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

describe('mapillarySignItems', () => {
  it('queries a small box around the seed and maps features to clue items', async () => {
    const fetchFn = vi.fn((url: string) => {
      if (url.includes('/map_features')) {
        return json({ data: [
          { id: 'f1', object_value: 'regulatory--stop--g1', images: { data: [{ id: 'i1' }] } },
          { id: 'f2', object_value: 'warning--curve-left--g1', images: { data: [{ id: 'i2' }] } },
          { id: 'f3', object_value: 'x', images: { data: [] } },
        ] });
      }
      const id = url.match(/graph\.mapillary\.com\/(\w+)\?/)![1];
      return json({ thumb_1024_url: `https://img/${id}.jpg` });
    });
    const items = await mapillarySignItems(fr, 'TOKEN', { fetchFn, limit: 5, seed: async () => ({ lat: 48.85, lng: 2.35 }) });
    const featureUrl = new URL(fetchFn.mock.calls[0][0]);
    expect(featureUrl.searchParams.get('bbox')).toBe('2.3,48.8,2.4,48.9');
    expect(featureUrl.searchParams.get('access_token')).toBe('TOKEN');
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ id: 'mly:f1', country: 'FR', source: { type: 'image', url: 'https://img/i1.jpg' } });
    expect(items[0].source).toMatchObject({ attribution: '© Mapillary contributors, CC BY-SA' });
    expect(items[0].note).toContain('stop');
  });

  it('reports a rejected token', async () => {
    const fetchFn = vi.fn(() => json({ error: 'nope' }, 401));
    await expect(mapillarySignItems(fr, 'BAD', { fetchFn, seed: async () => ({ lat: 48.85, lng: 2.35 }) })).rejects.toThrow('Mapillary token rejected');
  });
});
