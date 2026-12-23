import { LEVEL_IDS } from './levels.js';

/** The hardest level: the last one in unlock order (Avanzado). */
export const HARDEST_LEVEL = LEVEL_IDS[LEVEL_IDS.length - 1];

/**
 * Easter egg: a perfect practice run (every question right on the first try)
 * on the hardest level. Purely cosmetic — it gives no points.
 */
export function isEasterEgg(nivel, aciertos, total) {
  return nivel === HARDEST_LEVEL && total > 0 && aciertos === total;
}
