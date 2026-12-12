import { LEVEL_IDS } from './levels.js';

export const QUESTION_TYPES = ['salida', 'error', 'completar', 'comparar'];

// Options are shuffled when shown, so none may point at another option.
const CROSS_REFERENCE = [
  /\b(ninguna|todas)\s+(de\s+)?las\s+anteriores\b/i,
  /^\s*[A-D]\s*(,|y|e|o|u)\s*[A-D]\s*\.?\s*$/,
  /\bopci[oó]n(es)?\s+[A-D]\b/i,
  /\b(ambas|todas)\s+(son|las\s+opciones)\b/i,
  /\bninguna\s+(es|son)\s+correctas?\b/i,
  /\bambas\s+opciones\b/i,
];

const isText = (v) => typeof v === 'string' && v.trim() !== '';

function checkIds(items, label, errors) {
  const seen = new Set();
  items.forEach((item, i) => {
    if (!isText(item.id)) {
      errors.push(`${label} #${i}: falta el id`);
      return;
    }
    if (seen.has(item.id)) errors.push(`${label} ${item.id}: id duplicado`);
    seen.add(item.id);
  });
}

function checkLevel(item, where, errors) {
  if (!LEVEL_IDS.includes(item.nivel)) errors.push(`${where}: nivel inválido "${item.nivel}"`);
}

function checkCode(item, where, errors) {
  if ('codigo' in item && !isText(item.codigo)) errors.push(`${where}: codigo vacío o no es texto`);
}

/**
 * Validates the multiple-choice question bank.
 * Returns a list of error messages; an empty list means the bank is valid.
 */
export function validateBank(questions, { perLevel = 10, levels = LEVEL_IDS } = {}) {
  const errors = [];
  checkIds(questions, 'pregunta', errors);

  questions.forEach((q, i) => {
    const where = `pregunta ${q.id ?? `#${i}`}`;
    checkLevel(q, where, errors);
    if (!QUESTION_TYPES.includes(q.tipo)) errors.push(`${where}: tipo inválido "${q.tipo}"`);
    if (!isText(q.enunciado)) errors.push(`${where}: falta el enunciado`);
    if (!isText(q.explicacion)) errors.push(`${where}: falta la explicacion`);
    checkCode(q, where, errors);

    if (!Array.isArray(q.opciones) || q.opciones.length !== 4) {
      errors.push(`${where}: debe tener 4 opciones`);
    } else {
      q.opciones.forEach((opt, j) => {
        if (!isText(opt)) errors.push(`${where}: opción ${j} vacía`);
        else if (CROSS_REFERENCE.some((re) => re.test(opt)))
          errors.push(`${where}: la opción "${opt}" hace referencia a otra opción`);
      });
      const trimmed = q.opciones.filter(isText).map((o) => o.trim());
      if (new Set(trimmed).size !== trimmed.length) errors.push(`${where}: opción repetida`);
    }

    if (!Number.isInteger(q.correcta) || q.correcta < 0 || q.correcta > 3)
      errors.push(`${where}: correcta debe ser un entero de 0 a 3`);
  });

  for (const nivel of levels) {
    const count = questions.filter((q) => q.nivel === nivel).length;
    if (count !== perLevel)
      errors.push(`nivel ${nivel}: ${count} preguntas, se esperaban ${perLevel}`);
  }
  return errors;
}

/**
 * Validates the True/False statement bank.
 * Returns a list of error messages; an empty list means the bank is valid.
 */
export function validateTrueFalseBank(items, { min = 15 } = {}) {
  const errors = [];
  checkIds(items, 'afirmación', errors);

  items.forEach((s, i) => {
    const where = `afirmación ${s.id ?? `#${i}`}`;
    checkLevel(s, where, errors);
    if (!isText(s.afirmacion)) errors.push(`${where}: falta la afirmacion`);
    if (typeof s.verdadero !== 'boolean') errors.push(`${where}: verdadero debe ser booleano`);
    if (!isText(s.explicacion)) errors.push(`${where}: falta la explicacion`);
    checkCode(s, where, errors);
  });

  if (items.length < min)
    errors.push(`se esperaban al menos ${min} afirmaciones, hay ${items.length}`);
  return errors;
}
