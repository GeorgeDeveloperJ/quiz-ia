// Levels in unlock order. Exam times come from SPECS §5.
export const LEVELS = [
  { id: 'basico', nombre: 'Básico', minutosExamen: 5 },
  { id: 'intermedio', nombre: 'Intermedio', minutosExamen: 6 },
  { id: 'avanzado', nombre: 'Avanzado', minutosExamen: 7 },
];

export const LEVEL_IDS = LEVELS.map((l) => l.id);

export function getLevel(id) {
  return LEVELS.find((l) => l.id === id);
}
