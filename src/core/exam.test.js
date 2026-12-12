import { describe, it, expect } from 'vitest';
import {
  EXAM_SIZE,
  startExam,
  answerQuestion,
  remainingMs,
  isExpired,
  unansweredCount,
  examQuestions,
  gradeExam,
  beginExam,
  finishExam,
} from './exam.js';
import { createRng } from './shuffle.js';
import { createInitialProgress, isUnlocked } from './progress.js';

const MIN = 60_000;
const T0 = 1_700_000_000_000;

function makeBank() {
  return ['basico', 'intermedio', 'avanzado'].flatMap((nivel) =>
    Array.from({ length: 10 }, (_, i) => ({
      id: `${nivel}-${i}`,
      nivel,
      tipo: 'salida',
      enunciado: `pregunta ${i}`,
      opciones: [`ok-${i}`, 'b', 'c', 'd'],
      correcta: 0,
      explicacion: 'x',
    })),
  );
}
const bank = makeBank();

/** Displayed index of the correct option for question i of the session. */
function correctIndex(session, i) {
  return examQuestions(session, bank)[i].correcta;
}

function start(nivel = 'basico', seed = 1) {
  return startExam({ nivel, bank, now: T0, rng: createRng(seed) });
}

describe('startExam', () => {
  it('picks 8 distinct questions of the level', () => {
    const s = start();
    expect(EXAM_SIZE).toBe(8);
    expect(s.preguntas).toHaveLength(8);
    const ids = s.preguntas.map((p) => p.id);
    expect(new Set(ids).size).toBe(8);
    ids.forEach((id) => expect(id).toMatch(/^basico-/));
    expect(s.respuestas).toEqual(Array(8).fill(null));
  });

  it('sets the deadline from the level time limit (5/6/7 min)', () => {
    expect(start('basico').deadline).toBe(T0 + 5 * MIN);
    expect(start('intermedio').deadline).toBe(T0 + 6 * MIN);
    expect(start('avanzado').deadline).toBe(T0 + 7 * MIN);
    expect(start().inicio).toBe(T0);
  });

  it('is deterministic with the same seed and varies with another', () => {
    expect(start('basico', 3)).toEqual(start('basico', 3));
    expect(start('basico', 3).preguntas).not.toEqual(start('basico', 4).preguntas);
  });

  it('is plain JSON so it can be saved and resumed', () => {
    const s = start();
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});

describe('examQuestions', () => {
  it('returns the questions with options in the saved shuffled order', () => {
    const s = start();
    const qs = examQuestions(s, bank);
    qs.forEach((q, i) => {
      expect(q.id).toBe(s.preguntas[i].id);
      expect(q.opciones[q.correcta]).toMatch(/^ok-/);
    });
  });

  it('gives the same questions after a JSON round-trip (resume)', () => {
    const s = start();
    const resumed = JSON.parse(JSON.stringify(s));
    expect(examQuestions(resumed, bank)).toEqual(examQuestions(s, bank));
  });
});

describe('timer', () => {
  it('computes remaining time from the deadline, not from ticks', () => {
    const s = start();
    expect(remainingMs(s, T0)).toBe(5 * MIN);
    expect(remainingMs(s, T0 + 2 * MIN)).toBe(3 * MIN);
    expect(remainingMs(s, T0 + 10 * MIN)).toBe(0);
  });

  it('expires exactly at the deadline', () => {
    const s = start();
    expect(isExpired(s, T0 + 5 * MIN - 1)).toBe(false);
    expect(isExpired(s, T0 + 5 * MIN)).toBe(true);
  });
});

describe('answerQuestion', () => {
  it('records and changes answers without mutating', () => {
    const s0 = start();
    const s1 = answerQuestion(s0, 2, 1, T0 + 1000);
    expect(s1.respuestas[2]).toBe(1);
    expect(s0.respuestas[2]).toBeNull();
    const s2 = answerQuestion(s1, 2, 3, T0 + 2000);
    expect(s2.respuestas[2]).toBe(3);
    expect(unansweredCount(s2)).toBe(7);
  });

  it('ignores answers after the deadline', () => {
    const s = start();
    expect(answerQuestion(s, 0, 1, T0 + 5 * MIN)).toBe(s);
  });

  it('rejects out-of-range indexes', () => {
    const s = start();
    expect(() => answerQuestion(s, 8, 0, T0)).toThrow();
    expect(() => answerQuestion(s, 0, 4, T0)).toThrow();
  });
});

describe('gradeExam', () => {
  it('grades correct answers and counts unanswered as wrong', () => {
    let s = start();
    for (let i = 0; i < 6; i++) s = answerQuestion(s, i, correctIndex(s, i), T0);
    const r = gradeExam(s, bank, T0 + 3 * MIN);
    expect(r.aciertos).toBe(6);
    expect(r.total).toBe(8);
    expect(r.nota).toBe(75);
    expect(r.aprobado).toBe(true);
    expect(r.tiempoUsadoMs).toBe(3 * MIN);
    expect(r.revision[6]).toMatchObject({ respuesta: null, acierto: false });
    expect(r.revision[0].acierto).toBe(true);
  });

  it('wrong answers do not count', () => {
    let s = start();
    for (let i = 0; i < 8; i++) s = answerQuestion(s, i, (correctIndex(s, i) + 1) % 4, T0);
    expect(gradeExam(s, bank, T0).nota).toBe(0);
  });

  it('caps the time used at the time limit', () => {
    expect(gradeExam(start(), bank, T0 + 60 * MIN).tiempoUsadoMs).toBe(5 * MIN);
  });
});

describe('beginExam / finishExam (progress integration)', () => {
  it('stores the active exam in progress', () => {
    const p = beginExam(createInitialProgress(), { nivel: 'basico', bank, now: T0, rng: createRng(1) });
    expect(p.examenActivo.nivel).toBe('basico');
  });

  it('allows only one active exam at a time', () => {
    const p = beginExam(createInitialProgress(), { nivel: 'basico', bank, now: T0, rng: createRng(1) });
    expect(() => beginExam(p, { nivel: 'basico', bank, now: T0, rng: createRng(2) })).toThrow();
  });

  it('refuses to start an exam on a locked level', () => {
    expect(() =>
      beginExam(createInitialProgress(), { nivel: 'avanzado', bank, now: T0, rng: createRng(1) }),
    ).toThrow();
  });

  it('finishing grades, clears the active exam and unlocks on a pass', () => {
    let p = beginExam(createInitialProgress(), { nivel: 'basico', bank, now: T0, rng: createRng(1) });
    for (let i = 0; i < 8; i++) {
      p = { ...p, examenActivo: answerQuestion(p.examenActivo, i, correctIndex(p.examenActivo, i), T0) };
    }
    const r = finishExam(p, bank, T0 + MIN);
    expect(r.progress.examenActivo).toBeNull();
    expect(r.result.nota).toBe(100);
    expect(r.desbloqueado).toBe('intermedio');
    expect(isUnlocked(r.progress, 'intermedio')).toBe(true);
    expect(r.progress.puntos).toBe(100);
  });

  it('finishing after the deadline (e.g. on resume) auto-submits what was answered', () => {
    let p = beginExam(createInitialProgress(), { nivel: 'basico', bank, now: T0, rng: createRng(1) });
    p = { ...p, examenActivo: answerQuestion(p.examenActivo, 0, correctIndex(p.examenActivo, 0), T0) };
    const r = finishExam(p, bank, T0 + 99 * MIN);
    expect(r.result.aciertos).toBe(1);
    expect(r.result.nota).toBe(13);
    expect(r.desbloqueado).toBeNull();
  });

  it('throws when there is no active exam', () => {
    expect(() => finishExam(createInitialProgress(), bank, T0)).toThrow();
  });
});
