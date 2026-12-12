import { describe, it, expect } from 'vitest';
import { formatTime } from './exam.js';

describe('formatTime', () => {
  it.each([
    [5 * 60_000, '05:00'],
    [3 * 60_000 + 7_000, '03:07'],
    [59_001, '01:00'],
    [999, '00:01'],
    [0, '00:00'],
  ])('%i ms → %s', (ms, text) => {
    expect(formatTime(ms)).toBe(text);
  });
});
