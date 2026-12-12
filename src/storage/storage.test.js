import { describe, it, expect } from 'vitest';
import { createStorage, STORAGE_KEY } from './storage.js';
import { createInitialProgress } from '../core/progress.js';

/** Minimal in-memory stand-in for window.localStorage. */
function fakeLocalStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    },
    removeItem: (k) => {
      delete data[k];
    },
  };
}

function brokenLocalStorage() {
  const fail = () => {
    throw new Error('SecurityError: storage disabled');
  };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

describe('storage', () => {
  it('uses the versioned key quiz-ia:v1', () => {
    expect(STORAGE_KEY).toBe('quiz-ia:v1');
  });

  it('returns the initial progress when nothing is saved', () => {
    const s = createStorage(fakeLocalStorage());
    expect(s.load()).toEqual(createInitialProgress());
    expect(s.available).toBe(true);
  });

  it('saves and loads progress', () => {
    const backend = fakeLocalStorage();
    const progress = { ...createInitialProgress(), puntos: 42 };
    createStorage(backend).save(progress);
    expect(JSON.parse(backend.data[STORAGE_KEY]).version).toBe(1);
    expect(createStorage(backend).load()).toEqual(progress);
  });

  it('resets to the initial state on corrupt JSON', () => {
    const s = createStorage(fakeLocalStorage({ [STORAGE_KEY]: '{not json' }));
    expect(s.load()).toEqual(createInitialProgress());
  });

  it('resets to the initial state on another version', () => {
    const saved = JSON.stringify({ version: 2, progress: { puntos: 999 } });
    const s = createStorage(fakeLocalStorage({ [STORAGE_KEY]: saved }));
    expect(s.load()).toEqual(createInitialProgress());
  });

  it('resets to the initial state when the saved shape is wrong', () => {
    for (const progress of [null, 5, { puntos: 'x' }, { puntos: 1 }]) {
      const saved = JSON.stringify({ version: 1, progress });
      const s = createStorage(fakeLocalStorage({ [STORAGE_KEY]: saved }));
      expect(s.load(), JSON.stringify(progress)).toEqual(createInitialProgress());
    }
  });

  it('falls back to memory when localStorage is unavailable', () => {
    for (const backend of [brokenLocalStorage(), undefined]) {
      const s = createStorage(backend);
      expect(s.available).toBe(false);
      expect(s.load()).toEqual(createInitialProgress());
      const progress = { ...createInitialProgress(), puntos: 7 };
      s.save(progress);
      expect(s.load()).toEqual(progress);
    }
  });

  it('keeps working in memory if a write fails (e.g. quota exceeded)', () => {
    const backend = fakeLocalStorage();
    const s = createStorage(backend);
    backend.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    const progress = { ...createInitialProgress(), puntos: 9 };
    s.save(progress);
    expect(s.load()).toEqual(progress);
  });

  it('goes back to the backend once a later write succeeds', () => {
    const backend = fakeLocalStorage();
    const s = createStorage(backend);
    const realSet = backend.setItem;
    backend.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    s.save({ ...createInitialProgress(), puntos: 9 });
    backend.setItem = realSet;
    const latest = { ...createInitialProgress(), puntos: 20 };
    s.save(latest);
    expect(s.load()).toEqual(latest);
    expect(createStorage(backend).load()).toEqual(latest);
  });

  it('accepts a valid active exam', () => {
    const exam = {
      nivel: 'basico',
      inicio: 1,
      deadline: 2,
      preguntas: [{ id: 'b1', orden: [1, 0, 3, 2] }],
      respuestas: [null],
    };
    const progress = { ...createInitialProgress(), examenActivo: exam };
    const saved = JSON.stringify({ version: 1, progress });
    expect(createStorage(fakeLocalStorage({ [STORAGE_KEY]: saved })).load()).toEqual(progress);
  });

  it('resets when the active exam or other fields are malformed', () => {
    const good = {
      nivel: 'basico',
      inicio: 1,
      deadline: 2,
      preguntas: [{ id: 'b1', orden: [0, 1, 2, 3] }],
      respuestas: [null],
    };
    const base = createInitialProgress();
    const bad = [
      (() => {
        const p = { ...base };
        delete p.examenActivo;
        return p;
      })(),
      { ...base, examenActivo: 'x' },
      { ...base, examenActivo: {} },
      { ...base, examenActivo: { ...good, nivel: 'experto' } },
      { ...base, examenActivo: { ...good, deadline: 'later' } },
      { ...base, examenActivo: { ...good, preguntas: [{ id: 'b1' }] } },
      { ...base, examenActivo: { ...good, respuestas: [] } },
      { ...base, niveles: { ...base.niveles, basico: { desbloqueado: true, mejorNota: 'x' } } },
      { ...base, records: { contrarreloj: 'x' } },
    ];
    for (const progress of bad) {
      const saved = JSON.stringify({ version: 1, progress });
      const s = createStorage(fakeLocalStorage({ [STORAGE_KEY]: saved }));
      expect(s.load(), JSON.stringify(progress)).toEqual(createInitialProgress());
    }
  });

  it('reset() clears saved data and returns the initial progress', () => {
    const backend = fakeLocalStorage();
    const s = createStorage(backend);
    s.save({ ...createInitialProgress(), puntos: 5 });
    expect(s.reset()).toEqual(createInitialProgress());
    expect(backend.data[STORAGE_KEY]).toBeUndefined();
    expect(s.load()).toEqual(createInitialProgress());
  });

  it('load returns a copy, so callers cannot mutate the stored state', () => {
    const s = createStorage(undefined);
    s.save(createInitialProgress());
    s.load().puntos = 100;
    expect(s.load().puntos).toBe(0);
  });
});
