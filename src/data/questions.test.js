import { describe, it, expect } from 'vitest';
import { QUESTIONS } from './questions.js';
import { validateBank } from '../core/validateBank.js';

describe('question bank', () => {
  it('is valid (levels written so far)', () => {
    expect(validateBank(QUESTIONS, { levels: ['basico', 'intermedio'] })).toEqual([]);
  });
});
