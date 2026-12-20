import { describe, it, expect, beforeEach, vi } from 'vitest';
import { load, save, addGame, getGames, type GameRecord } from './storage';

beforeEach(() => localStorage.clear());

describe('storage', () => {
  it('round-trips values', () => {
    save('x', { a: 1 });
    expect(load('x', { a: 0 })).toEqual({ a: 1 });
    expect(localStorage.getItem('geotrainer:x')).toBe('{"a":1}');
  });
  it('returns the fallback for corrupt JSON', () => {
    localStorage.setItem('geotrainer:x', '{nope');
    expect(load('x', 5)).toBe(5);
  });
  it('returns the fallback when storage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied'); });
    expect(load('x', 'fb')).toBe('fb');
    spy.mockRestore();
  });
  it('keeps the newest 200 games', () => {
    for (let i = 0; i < 201; i++) addGame({ at: i, rounds: [], total: i } as GameRecord);
    const games = getGames();
    expect(games).toHaveLength(200);
    expect(games[0].at).toBe(1);
    expect(games[199].at).toBe(200);
  });
});
