import { describe, it, expect } from 'vitest';
import {
  createInitialProgress,
  isUnlocked,
  isPassed,
  applyPracticeAnswer,
  applyExamResult,
  PRACTICE_POINTS,
  levelStatus,
} from './progress.js';

describe('createInitialProgress', () => {
  it('starts with 0 points and only Básico unlocked', () => {
    const p = createInitialProgress();
    expect(p.puntos).toBe(0);
    expect(isUnlocked(p, 'basico')).toBe(true);
    expect(isUnlocked(p, 'intermedio')).toBe(false);
    expect(isUnlocked(p, 'avanzado')).toBe(false);
    expect(p.niveles.basico.mejorNota).toBeNull();
    expect(p.examenActivo).toBeNull();
  });

  it('returns a fresh object every time', () => {
    const a = createInitialProgress();
    a.niveles.basico.mejorNota = 50;
    expect(createInitialProgress().niveles.basico.mejorNota).toBeNull();
  });

  it('treats unknown levels as locked', () => {
    expect(isUnlocked(createInitialProgress(), 'experto')).toBe(false);
  });
});

describe('applyPracticeAnswer', () => {
  it('awards points the first time a question is answered correctly', () => {
    const { progress, puntosGanados } = applyPracticeAnswer(createInitialProgress(), 'b01', true);
    expect(puntosGanados).toBe(PRACTICE_POINTS);
    expect(progress.puntos).toBe(10);
  });

  it('does not award points again for the same question', () => {
    let { progress } = applyPracticeAnswer(createInitialProgress(), 'b01', true);
    const second = applyPracticeAnswer(progress, 'b01', true);
    expect(second.puntosGanados).toBe(0);
    expect(second.progress.puntos).toBe(10);
  });

  it('awards nothing for a wrong answer, and still allows points later', () => {
    const wrong = applyPracticeAnswer(createInitialProgress(), 'b01', false);
    expect(wrong.puntosGanados).toBe(0);
    expect(applyPracticeAnswer(wrong.progress, 'b01', true).puntosGanados).toBe(10);
  });

  it('does not mutate the input', () => {
    const p = createInitialProgress();
    applyPracticeAnswer(p, 'b01', true);
    expect(p).toEqual(createInitialProgress());
  });
});

describe('applyExamResult', () => {
  it('passing Básico unlocks Intermedio and reports it', () => {
    const r = applyExamResult(createInitialProgress(), 'basico', 75);
    expect(r.aprobado).toBe(true);
    expect(r.desbloqueado).toBe('intermedio');
    expect(isUnlocked(r.progress, 'intermedio')).toBe(true);
    expect(isUnlocked(r.progress, 'avanzado')).toBe(false);
    expect(isPassed(r.progress, 'basico')).toBe(true);
  });

  it('failing does not unlock the next level', () => {
    const r = applyExamResult(createInitialProgress(), 'basico', 63);
    expect(r.aprobado).toBe(false);
    expect(r.desbloqueado).toBeNull();
    expect(isUnlocked(r.progress, 'intermedio')).toBe(false);
    expect(isPassed(r.progress, 'basico')).toBe(false);
  });

  it('passing Intermedio unlocks Avanzado; passing Avanzado unlocks nothing new', () => {
    let p = applyExamResult(createInitialProgress(), 'basico', 75).progress;
    const r2 = applyExamResult(p, 'intermedio', 88);
    expect(r2.desbloqueado).toBe('avanzado');
    const r3 = applyExamResult(r2.progress, 'avanzado', 100);
    expect(r3.desbloqueado).toBeNull();
    expect(r3.aprobado).toBe(true);
  });

  it('a level never locks again after a later failure', () => {
    let p = applyExamResult(createInitialProgress(), 'basico', 75).progress;
    p = applyExamResult(p, 'basico', 0).progress;
    expect(isUnlocked(p, 'intermedio')).toBe(true);
    expect(isPassed(p, 'basico')).toBe(true);
  });

  it('does not report an unlock when the next level was already unlocked', () => {
    let p = applyExamResult(createInitialProgress(), 'basico', 75).progress;
    expect(applyExamResult(p, 'basico', 88).desbloqueado).toBeNull();
  });

  it('keeps the best grade and only adds the improvement as points', () => {
    let r = applyExamResult(createInitialProgress(), 'basico', 63);
    expect(r.puntosGanados).toBe(63);
    r = applyExamResult(r.progress, 'basico', 50);
    expect(r.puntosGanados).toBe(0);
    expect(r.progress.niveles.basico.mejorNota).toBe(63);
    r = applyExamResult(r.progress, 'basico', 75);
    expect(r.puntosGanados).toBe(12);
    expect(r.progress.niveles.basico.mejorNota).toBe(75);
    r = applyExamResult(r.progress, 'basico', 75);
    expect(r.puntosGanados).toBe(0);
    expect(r.progress.puntos).toBe(75);
  });

  it('a grade of 0 on a first attempt is recorded', () => {
    const r = applyExamResult(createInitialProgress(), 'basico', 0);
    expect(r.progress.niveles.basico.mejorNota).toBe(0);
    expect(r.puntosGanados).toBe(0);
  });

  it('refuses an exam result for a locked level', () => {
    expect(() => applyExamResult(createInitialProgress(), 'avanzado', 100)).toThrow();
  });

  it('does not mutate the input', () => {
    const p = createInitialProgress();
    applyExamResult(p, 'basico', 100);
    expect(p).toEqual(createInitialProgress());
  });
});

describe('levelStatus', () => {
  it('is bloqueado, disponible or aprobado', () => {
    const fresh = createInitialProgress();
    expect(levelStatus(fresh, 'basico')).toBe('disponible');
    expect(levelStatus(fresh, 'intermedio')).toBe('bloqueado');
    const failed = applyExamResult(fresh, 'basico', 50).progress;
    expect(levelStatus(failed, 'basico')).toBe('disponible');
    const passed = applyExamResult(fresh, 'basico', 75).progress;
    expect(levelStatus(passed, 'basico')).toBe('aprobado');
    expect(levelStatus(passed, 'intermedio')).toBe('disponible');
  });
});
