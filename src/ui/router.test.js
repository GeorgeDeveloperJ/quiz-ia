import { describe, it, expect } from 'vitest';
import { parseRoute, guardRoute } from './router.js';
import { createInitialProgress, applyExamResult } from '../core/progress.js';

describe('parseRoute', () => {
  it.each([
    ['', { name: 'home', params: {} }],
    ['#', { name: 'home', params: {} }],
    ['#/', { name: 'home', params: {} }],
    ['#/nivel/basico', { name: 'practice', params: { nivel: 'basico' } }],
    ['#/examen/avanzado', { name: 'exam', params: { nivel: 'avanzado' } }],
    ['#/resultado', { name: 'result', params: {} }],
    ['#/juegos', { name: 'games', params: {} }],
    ['#/juegos/contrarreloj', { name: 'timeAttack', params: {} }],
    ['#/juegos/verdadero-falso', { name: 'trueFalse', params: {} }],
    ['#/progreso', { name: 'progress', params: {} }],
  ])('%s', (hash, expected) => {
    expect(parseRoute(hash)).toEqual(expected);
  });

  it('marks unknown paths as notFound', () => {
    expect(parseRoute('#/nada').name).toBe('notFound');
    expect(parseRoute('#/nivel').name).toBe('notFound');
    expect(parseRoute('#/nivel/basico/extra').name).toBe('notFound');
  });

  it('does not match inherited object keys', () => {
    for (const hash of ['#/constructor', '#/toString', '#/__proto__', '#/constructor/x', '#/hasOwnProperty/basico']) {
      expect(parseRoute(hash).name, hash).toBe('notFound');
    }
  });
});

describe('guardRoute', () => {
  const fresh = createInitialProgress();

  it('lets unlocked level routes through', () => {
    expect(guardRoute(parseRoute('#/nivel/basico'), fresh)).toEqual(parseRoute('#/nivel/basico'));
    expect(guardRoute(parseRoute('#/examen/basico'), fresh).name).toBe('exam');
  });

  it('redirects locked levels home, even typed in the URL', () => {
    expect(guardRoute(parseRoute('#/examen/avanzado'), fresh)).toMatchObject({ name: 'home', redirect: true });
    expect(guardRoute(parseRoute('#/nivel/intermedio'), fresh)).toMatchObject({ name: 'home', redirect: true });
  });

  it('redirects unknown levels and unknown paths home', () => {
    expect(guardRoute(parseRoute('#/nivel/experto'), fresh)).toMatchObject({ name: 'home', redirect: true });
    expect(guardRoute(parseRoute('#/nada'), fresh)).toMatchObject({ name: 'home', redirect: true });
  });

  it('opens a level once it is unlocked', () => {
    const p = applyExamResult(fresh, 'basico', 75).progress;
    expect(guardRoute(parseRoute('#/nivel/intermedio'), p).name).toBe('practice');
  });
});
