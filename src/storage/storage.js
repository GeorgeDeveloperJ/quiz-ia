import { createInitialProgress } from '../core/progress.js';
import { LEVEL_IDS } from '../core/levels.js';

export const STORAGE_KEY = 'quiz-ia:v1';
const VERSION = 1;

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => Number.isFinite(v);

function isValidLevel(l) {
  return (
    isObject(l) &&
    typeof l.desbloqueado === 'boolean' &&
    (l.mejorNota === null || (isNum(l.mejorNota) && l.mejorNota >= 0 && l.mejorNota <= 100))
  );
}

function isValidExam(e) {
  if (e === null) return true;
  return (
    isObject(e) &&
    LEVEL_IDS.includes(e.nivel) &&
    isNum(e.inicio) &&
    isNum(e.deadline) &&
    Array.isArray(e.preguntas) &&
    e.preguntas.length > 0 &&
    e.preguntas.every(
      (q) => isObject(q) && typeof q.id === 'string' && Array.isArray(q.orden) && q.orden.every(Number.isInteger),
    ) &&
    Array.isArray(e.respuestas) &&
    e.respuestas.length === e.preguntas.length &&
    e.respuestas.every((r) => r === null || Number.isInteger(r))
  );
}

function isValidProgress(p) {
  return (
    isObject(p) &&
    isNum(p.puntos) &&
    isObject(p.niveles) &&
    LEVEL_IDS.every((id) => isValidLevel(p.niveles[id])) &&
    Array.isArray(p.practicaAcertadas) &&
    'examenActivo' in p &&
    isValidExam(p.examenActivo) &&
    isObject(p.records) &&
    Object.values(p.records).every(isNum)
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
      memory = null;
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
