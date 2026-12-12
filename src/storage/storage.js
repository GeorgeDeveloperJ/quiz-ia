import { createInitialProgress } from '../core/progress.js';
import { LEVEL_IDS } from '../core/levels.js';

export const STORAGE_KEY = 'quiz-ia:v1';
const VERSION = 1;

function isValidProgress(p) {
  return (
    p !== null &&
    typeof p === 'object' &&
    Number.isFinite(p.puntos) &&
    p.niveles !== null &&
    typeof p.niveles === 'object' &&
    LEVEL_IDS.every((id) => typeof p.niveles[id]?.desbloqueado === 'boolean') &&
    Array.isArray(p.practicaAcertadas) &&
    p.records !== null &&
    typeof p.records === 'object'
  );
}

function probe(backend) {
  try {
    const k = `${STORAGE_KEY}:probe`;
    backend.setItem(k, '1');
    backend.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

const clone = (v) => JSON.parse(JSON.stringify(v));

/**
 * The only module that touches localStorage. Pass the backend explicitly
 * (window.localStorage in the app, a fake in tests). If it is missing or
 * throws, progress lives in memory and `available` is false.
 */
export function createStorage(backend) {
  const available = Boolean(backend) && probe(backend);
  let memory = null;

  function load() {
    // memory holds the latest state whenever writing to the backend failed
    if (memory) return clone(memory);
    if (!available) return createInitialProgress();
    try {
      const raw = backend.getItem(STORAGE_KEY);
      if (raw == null) return createInitialProgress();
      const saved = JSON.parse(raw);
      if (saved?.version !== VERSION || !isValidProgress(saved.progress)) return createInitialProgress();
      return saved.progress;
    } catch {
      return createInitialProgress();
    }
  }

  function save(progress) {
    if (!available) {
      memory = clone(progress);
      return;
    }
    try {
      backend.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, progress }));
    } catch {
      memory = clone(progress);
    }
  }

  function reset() {
    memory = null;
    if (available) {
      try {
        backend.removeItem(STORAGE_KEY);
      } catch {
        /* nothing saved to clear */
      }
    }
    return createInitialProgress();
  }

  return { available, load, save, reset };
}
