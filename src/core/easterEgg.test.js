import { describe, it, expect } from 'vitest';
import { isEasterEgg, HARDEST_LEVEL } from './easterEgg.js';

describe('isEasterEgg', () => {
  it('the hardest level is Avanzado', () => {
    expect(HARDEST_LEVEL).toBe('avanzado');
  });

  it('appears on a perfect Avanzado practice run', () => {
    expect(isEasterEgg('avanzado', 10, 10)).toBe(true);
  });

  it('does not appear with any mistake', () => {
    expect(isEasterEgg('avanzado', 9, 10)).toBe(false);
  });

  it('does not appear on easier levels', () => {
    expect(isEasterEgg('basico', 10, 10)).toBe(false);
    expect(isEasterEgg('intermedio', 10, 10)).toBe(false);
  });

  it('does not appear when the level has no questions', () => {
    expect(isEasterEgg('avanzado', 0, 0)).toBe(false);
  });
});
