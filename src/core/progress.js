import { LEVEL_IDS } from './levels.js';
import { isPass } from './grading.js';

export const PRACTICE_POINTS = 10;

/**
 * Progress state saved in the browser. Functions here are pure:
 * they return a new state and never mutate the one they receive.
 */
export function createInitialProgress() {
  return {
    puntos: 0,
    niveles: Object.fromEntries(
      LEVEL_IDS.map((id, i) => [id, { desbloqueado: i === 0, mejorNota: null }]),
    ),
    practicaAcertadas: [],
    examenActivo: null,
    records: { contrarreloj: 0, verdaderoFalso: 0 },
  };
}

export function isUnlocked(progress, nivel) {
  return progress.niveles[nivel]?.desbloqueado === true;
}

export function isPassed(progress, nivel) {
  const nota = progress.niveles[nivel]?.mejorNota;
  return nota != null && isPass(nota);
}

/** +10 only the first time each question id is answered correctly. */
export function applyPracticeAnswer(progress, questionId, correct) {
  if (!correct || progress.practicaAcertadas.includes(questionId)) {
    return { progress, puntosGanados: 0 };
  }
  return {
    progress: {
      ...progress,
      puntos: progress.puntos + PRACTICE_POINTS,
      practicaAcertadas: [...progress.practicaAcertadas, questionId],
    },
    puntosGanados: PRACTICE_POINTS,
  };
}

/**
 * Records an exam grade: keeps the best grade, adds only the improvement
 * as points, and unlocks the next level on a pass.
 */
export function applyExamResult(progress, nivel, nota) {
  if (!isUnlocked(progress, nivel)) throw new Error(`nivel bloqueado: ${nivel}`);

  const previous = progress.niveles[nivel].mejorNota;
  const best = previous == null ? nota : Math.max(previous, nota);
  const puntosGanados = best - (previous ?? 0);
  const aprobado = isPass(nota);

  const niveles = { ...progress.niveles, [nivel]: { ...progress.niveles[nivel], mejorNota: best } };

  let desbloqueado = null;
  const next = LEVEL_IDS[LEVEL_IDS.indexOf(nivel) + 1];
  if (aprobado && next && !niveles[next].desbloqueado) {
    niveles[next] = { ...niveles[next], desbloqueado: true };
    desbloqueado = next;
  }

  return {
    progress: { ...progress, puntos: progress.puntos + puntosGanados, niveles },
    puntosGanados,
    aprobado,
    desbloqueado,
  };
}

/** 'bloqueado' | 'disponible' | 'aprobado' — what the level map shows. */
export function levelStatus(progress, nivel) {
  if (!isUnlocked(progress, nivel)) return 'bloqueado';
  return isPassed(progress, nivel) ? 'aprobado' : 'disponible';
}
