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
