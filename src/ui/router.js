import { isUnlocked } from '../core/progress.js';

const STATIC = {
  '': 'home',
  resultado: 'result',
  juegos: 'games',
  'juegos/contrarreloj': 'timeAttack',
  'juegos/verdadero-falso': 'trueFalse',
  progreso: 'progress',
};

const LEVEL_ROUTES = { nivel: 'practice', examen: 'exam' };

/** '#/examen/basico' → { name: 'exam', params: { nivel: 'basico' } } */
export function parseRoute(hash) {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '');
  if (Object.hasOwn(STATIC, path)) return { name: STATIC[path], params: {} };
  const parts = path.split('/');
  if (parts.length === 2 && Object.hasOwn(LEVEL_ROUTES, parts[0])) {
    return { name: LEVEL_ROUTES[parts[0]], params: { nivel: parts[1] } };
  }
  return { name: 'notFound', params: {} };
}

/**
 * Locked or unknown levels and unknown paths go home, even if typed in the URL.
 * The app then replaces the hash with '#/' (no extra history entry).
 */
export function guardRoute(route, progress) {
  const home = { name: 'home', params: {}, redirect: true };
  if (route.name === 'notFound') return home;
  if (route.params.nivel !== undefined && !isUnlocked(progress, route.params.nivel)) return home;
  return route;
}

export const paths = {
  home: () => '#/',
  practice: (nivel) => `#/nivel/${nivel}`,
  exam: (nivel) => `#/examen/${nivel}`,
  result: () => '#/resultado',
  games: () => '#/juegos',
  timeAttack: () => '#/juegos/contrarreloj',
  trueFalse: () => '#/juegos/verdadero-falso',
  progress: () => '#/progreso',
};
