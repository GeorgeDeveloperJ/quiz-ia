import { describe, it, expect } from 'vitest';
import { validateBank, validateTrueFalseBank } from './validateBank.js';
import { LEVEL_IDS } from './levels.js';

function question(overrides = {}) {
  return {
    id: 'q',
    nivel: 'basico',
    tipo: 'salida',
    enunciado: '¿Qué imprime este código?',
    codigo: 'console.log(typeof null);',
    opciones: ['"object"', '"null"', '"undefined"', 'Lanza TypeError'],
    correcta: 0,
    explicacion: 'typeof null es "object" por un error histórico del lenguaje.',
    ...overrides,
  };
}

function fullBank(perLevel = 10) {
  return LEVEL_IDS.flatMap((nivel) =>
    Array.from({ length: perLevel }, (_, i) => question({ id: `${nivel}-${i}`, nivel })),
  );
}

describe('validateBank', () => {
  it('accepts a valid bank with 10 questions per level', () => {
    expect(validateBank(fullBank())).toEqual([]);
  });

  it('rejects duplicate ids', () => {
    const bank = fullBank();
    bank[1].id = bank[0].id;
    expect(validateBank(bank).join('\n')).toMatch(/id duplicado/);
  });

  it('rejects a missing or non-string id', () => {
    const bank = fullBank();
    bank[0].id = '';
    expect(validateBank(bank).join('\n')).toMatch(/id/);
  });

  it('rejects an unknown level', () => {
    const bank = fullBank();
    bank[0].nivel = 'experto';
    expect(validateBank(bank).join('\n')).toMatch(/nivel/);
  });

  it('rejects an unknown type', () => {
    const bank = fullBank();
    bank[0].tipo = 'definicion';
    expect(validateBank(bank).join('\n')).toMatch(/tipo/);
  });

  it('requires a non-empty statement and explanation', () => {
    const bank = fullBank();
    bank[0].enunciado = '  ';
    bank[1].explicacion = '';
    const errors = validateBank(bank).join('\n');
    expect(errors).toMatch(/enunciado/);
    expect(errors).toMatch(/explicacion/);
  });

  it('allows the code snippet to be absent but not empty or non-string', () => {
    const bank = fullBank();
    delete bank[0].codigo;
    expect(validateBank(bank)).toEqual([]);
    bank[1].codigo = '';
    expect(validateBank(bank).join('\n')).toMatch(/codigo/);
  });

  it('requires exactly 4 distinct non-empty options', () => {
    const three = fullBank();
    three[0].opciones = ['a', 'b', 'c'];
    expect(validateBank(three).join('\n')).toMatch(/4 opciones/);

    const dup = fullBank();
    dup[0].opciones = ['a', 'a', 'c', 'd'];
    expect(validateBank(dup).join('\n')).toMatch(/repetida/);

    const empty = fullBank();
    empty[0].opciones = ['a', ' ', 'c', 'd'];
    expect(validateBank(empty).join('\n')).toMatch(/vacía/);
  });

  it('requires correcta to be an integer from 0 to 3', () => {
    for (const bad of [-1, 4, 1.5, '0', undefined]) {
      const bank = fullBank();
      bank[0].correcta = bad;
      expect(validateBank(bank).join('\n')).toMatch(/correcta/);
    }
  });

  it('rejects options that refer to other options (they get shuffled)', () => {
    const texts = [
      'Ninguna de las anteriores',
      'Todas las anteriores',
      'A y B',
      'B o C',
      'La opción A es correcta',
      'Ambas son correctas',
      'Ninguna es correcta',
      'Ambas opciones funcionan',
    ];
    for (const text of texts) {
      const bank = fullBank();
      bank[0].opciones = [text, 'x', 'y', 'z'];
      expect(validateBank(bank).join('\n'), text).toMatch(/referencia a otra opción/);
    }
  });

  it('does not flag code-like options that merely contain single letters', () => {
    const bank = fullBank();
    bank[0].opciones = ['[1, 2, 3]', 'A', 'undefined y NaN', 'a || b'];
    expect(validateBank(bank)).toEqual([]);
    bank[0].opciones = ['TypeError', 'a && b', '"undefined"', 'Ninguno: lanza error'];
    expect(validateBank(bank)).toEqual([]);
  });

  it('requires the expected number of questions per level', () => {
    const bank = fullBank();
    bank.pop();
    expect(validateBank(bank).join('\n')).toMatch(/avanzado.*9.*10/);
    expect(validateBank(fullBank(2), { perLevel: 2 })).toEqual([]);
  });

  it('can check the count for only some levels (while content is being written)', () => {
    const basicoOnly = fullBank().filter((q) => q.nivel === 'basico');
    expect(validateBank(basicoOnly, { levels: ['basico'] })).toEqual([]);
    expect(validateBank(basicoOnly).join('\n')).toMatch(/intermedio/);
  });
});

function statement(overrides = {}) {
  return {
    id: 's',
    nivel: 'basico',
    afirmacion: 'Este código imprime 3.',
    codigo: 'console.log(1 + "2");',
    verdadero: false,
    explicacion: 'Concatena: imprime "12".',
    ...overrides,
  };
}

function tfBank(n = 15) {
  return Array.from({ length: n }, (_, i) =>
    statement({ id: `vf-${i}`, nivel: LEVEL_IDS[i % 3] }),
  );
}

describe('validateTrueFalseBank', () => {
  it('accepts a valid bank of 15 statements', () => {
    expect(validateTrueFalseBank(tfBank())).toEqual([]);
  });

  it('requires at least the minimum number of statements', () => {
    expect(validateTrueFalseBank(tfBank(14)).join('\n')).toMatch(/15/);
  });

  it('rejects duplicate ids and unknown levels', () => {
    const bank = tfBank();
    bank[1].id = bank[0].id;
    bank[2].nivel = 'x';
    const errors = validateTrueFalseBank(bank).join('\n');
    expect(errors).toMatch(/id duplicado/);
    expect(errors).toMatch(/nivel/);
  });

  it('requires a boolean verdadero, a statement and an explanation', () => {
    const bank = tfBank();
    bank[0].verdadero = 'true';
    bank[1].afirmacion = '';
    bank[2].explicacion = undefined;
    const errors = validateTrueFalseBank(bank).join('\n');
    expect(errors).toMatch(/verdadero/);
    expect(errors).toMatch(/afirmacion/);
    expect(errors).toMatch(/explicacion/);
  });
});
