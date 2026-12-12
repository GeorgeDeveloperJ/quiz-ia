import { describe, it, expect } from 'vitest';
import { grade, isPass, PASS_MARK } from './grading.js';

describe('grade', () => {
  it.each([
    [8, 8, 100],
    [7, 8, 88],
    [6, 8, 75],
    [5, 8, 63],
    [0, 8, 0],
  ])('%i of %i correct → %i', (correct, total, expected) => {
    expect(grade(correct, total)).toBe(expected);
  });

  it('returns 0 when there are no questions', () => {
    expect(grade(0, 0)).toBe(0);
  });

  it('rejects impossible inputs', () => {
    expect(() => grade(9, 8)).toThrow();
    expect(() => grade(-1, 8)).toThrow();
  });
});

describe('isPass', () => {
  it('passes at 70 or more', () => {
    expect(PASS_MARK).toBe(70);
    expect(isPass(70)).toBe(true);
    expect(isPass(75)).toBe(true);
    expect(isPass(69)).toBe(false);
  });

  it('6 of 8 passes and 5 of 8 fails', () => {
    expect(isPass(grade(6, 8))).toBe(true);
    expect(isPass(grade(5, 8))).toBe(false);
  });
});
