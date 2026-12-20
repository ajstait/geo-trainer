import { describe, it, expect } from 'vitest';
import { formatDistance, formatTime } from './dom';

describe('formatting', () => {
  it('formats distances', () => {
    expect(formatDistance(null)).toBe('No guess');
    expect(formatDistance(0.25)).toBe('250 m');
    expect(formatDistance(12.34)).toBe('12.3 km');
  });
  it('formats time', () => {
    expect(formatTime(65.9)).toBe('1:05');
    expect(formatTime(-3)).toBe('0:00');
  });
});

import { ordinal } from './dom';
describe('ordinal', () => {
  it('suffixes numbers', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th']);
  });
});
