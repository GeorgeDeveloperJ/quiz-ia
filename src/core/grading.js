export const PASS_MARK = 70;

/** Exam grade from 0 to 100: round(correct / total * 100). */
export function grade(correct, total) {
  if (correct < 0 || correct > total) throw new RangeError(`aciertos inválidos: ${correct}/${total}`);
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

export function isPass(nota) {
  return nota >= PASS_MARK;
}
