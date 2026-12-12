import { describe, it, expect } from 'vitest';
import { createRng, shuffle, pickN, shuffleOptions } from './shuffle.js';

const items = Array.from({ length: 20 }, (_, i) => i);

describe('createRng', () => {
  it('is deterministic for the same seed and returns numbers in [0, 1)', () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 100; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('gives different sequences for different seeds', () => {
    expect(createRng(1)()).not.toBe(createRng(2)());
  });
});

describe('shuffle', () => {
  it('returns the same result for the same seed', () => {
    expect(shuffle(items, createRng(7))).toEqual(shuffle(items, createRng(7)));
  });

  it('keeps every element exactly once', () => {
    expect([...shuffle(items, createRng(3))].sort((a, b) => a - b)).toEqual(items);
  });

  it('does not mutate the input', () => {
    const input = [1, 2, 3, 4];
    shuffle(input, createRng(5));
    expect(input).toEqual([1, 2, 3, 4]);
  });

  it('actually changes the order for some seed', () => {
    expect(shuffle(items, createRng(9))).not.toEqual(items);
  });

  it('works with Math.random by default', () => {
    expect(shuffle(items)).toHaveLength(items.length);
  });
});

describe('pickN', () => {
  it('picks n distinct elements from the input', () => {
    const picked = pickN(items, 8, createRng(11));
    expect(picked).toHaveLength(8);
    expect(new Set(picked).size).toBe(8);
    picked.forEach((x) => expect(items).toContain(x));
  });

  it('is deterministic for the same seed', () => {
    expect(pickN(items, 8, createRng(4))).toEqual(pickN(items, 8, createRng(4)));
  });

  it('returns everything (shuffled) when n exceeds the length', () => {
    expect(pickN([1, 2, 3], 8, createRng(1))).toHaveLength(3);
  });
});

describe('shuffleOptions', () => {
  const q = {
    id: 'x',
    opciones: ['correcta', 'b', 'c', 'd'],
    correcta: 0,
  };

  it('keeps the correct answer identified after shuffling', () => {
    for (let seed = 0; seed < 50; seed++) {
      const s = shuffleOptions(q, createRng(seed));
      expect(s.opciones[s.correcta]).toBe('correcta');
      expect([...s.opciones].sort()).toEqual([...q.opciones].sort());
    }
  });

  it('does not mutate the question', () => {
    shuffleOptions(q, createRng(1));
    expect(q).toEqual({ id: 'x', opciones: ['correcta', 'b', 'c', 'd'], correcta: 0 });
  });

  it('places the correct answer at different positions across seeds', () => {
    const positions = new Set();
    for (let seed = 0; seed < 50; seed++) positions.add(shuffleOptions(q, createRng(seed)).correcta);
    expect(positions.size).toBe(4);
  });
});
