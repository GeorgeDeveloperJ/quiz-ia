import { getLevel } from './levels.js';
import { pickN, shuffle } from './shuffle.js';
import { grade, isPass } from './grading.js';
import { isUnlocked, applyExamResult } from './progress.js';

export const EXAM_SIZE = 8;

/*
 * An exam session is plain JSON so it can be saved and resumed after a reload:
 * {
 *   nivel, inicio, deadline,             // timestamps in ms
 *   preguntas: [{ id, orden: [2,0,3,1] }], // question ids + shuffled option order
 *   respuestas: [displayedIndex | null],
 * }
 * The timer always derives from `deadline`, never from counting ticks.
 */

export function startExam({ nivel, bank, now, rng = Math.random }) {
  const level = getLevel(nivel);
  if (!level) throw new Error(`nivel inválido: ${nivel}`);
  const pool = bank.filter((q) => q.nivel === nivel);
  const preguntas = pickN(pool, EXAM_SIZE, rng).map((q) => ({
    id: q.id,
    orden: shuffle(q.opciones.map((_, i) => i), rng),
  }));
  return {
    nivel,
    inicio: now,
    deadline: now + level.minutosExamen * 60_000,
    preguntas,
    respuestas: preguntas.map(() => null),
  };
}

/** Questions as displayed: options in the session's order, `correcta` remapped. */
export function examQuestions(session, bank) {
  return session.preguntas.map(({ id, orden }) => {
    const q = bank.find((b) => b.id === id);
    if (!q) throw new Error(`pregunta no encontrada: ${id}`);
    return { ...q, opciones: orden.map((i) => q.opciones[i]), correcta: orden.indexOf(q.correcta) };
  });
}

export function remainingMs(session, now) {
  return Math.max(0, session.deadline - now);
}

export function isExpired(session, now) {
  return now >= session.deadline;
}

export function unansweredCount(session) {
  return session.respuestas.filter((r) => r === null).length;
}

/** Records (or changes) an answer. Answers after the deadline are ignored. */
export function answerQuestion(session, index, option, now) {
  if (index < 0 || index >= session.preguntas.length) throw new RangeError(`pregunta ${index}`);
  if (!Number.isInteger(option) || option < 0 || option > 3) throw new RangeError(`opción ${option}`);
  if (isExpired(session, now)) return session;
  const respuestas = [...session.respuestas];
  respuestas[index] = option;
  return { ...session, respuestas };
}

/** Grades the session. Unanswered questions count as wrong. */
export function gradeExam(session, bank, now) {
  const questions = examQuestions(session, bank);
  const revision = questions.map((pregunta, i) => {
    const respuesta = session.respuestas[i];
    return { pregunta, respuesta, acierto: respuesta === pregunta.correcta };
  });
  const aciertos = revision.filter((r) => r.acierto).length;
  const nota = grade(aciertos, questions.length);
  const end = Math.min(now, session.deadline);
  return {
    nivel: session.nivel,
    aciertos,
    total: questions.length,
    nota,
    aprobado: isPass(nota),
    tiempoUsadoMs: Math.max(0, end - session.inicio),
    revision,
  };
}

/** Starts an exam and stores it as the single active exam in progress. */
export function beginExam(progress, { nivel, bank, now, rng }) {
  if (progress.examenActivo) throw new Error('ya hay un examen en curso');
  if (!isUnlocked(progress, nivel)) throw new Error(`nivel bloqueado: ${nivel}`);
  return { ...progress, examenActivo: startExam({ nivel, bank, now, rng }) };
}

/**
 * Submits the active exam (manual submit, abandon, timeout or resume after
 * the deadline all go through here) and applies the result to progress.
 */
export function finishExam(progress, bank, now) {
  const session = progress.examenActivo;
  if (!session) throw new Error('no hay examen en curso');
  const result = gradeExam(session, bank, now);
  const applied = applyExamResult({ ...progress, examenActivo: null }, session.nivel, result.nota);
  return {
    progress: applied.progress,
    result,
    puntosGanados: applied.puntosGanados,
    desbloqueado: applied.desbloqueado,
  };
}
