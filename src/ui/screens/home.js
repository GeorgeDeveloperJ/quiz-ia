import { h, mount } from '../dom.js';
import { paths } from '../router.js';
import { LEVELS, getLevel } from '../../core/levels.js';
import { levelStatus } from '../../core/progress.js';
import { PASS_MARK } from '../../core/grading.js';
import { EXAM_SIZE } from '../../core/exam.js';

const STATUS_LABEL = {
  bloqueado: '🔒 Bloqueado',
  disponible: 'Disponible',
  aprobado: '✅ Aprobado',
};

function action(label, href, enabled, primary = false) {
  const cls = `btn${primary ? ' btn-primary' : ''}`;
  return enabled
    ? h('a', { class: cls, href }, label)
    : h('span', { class: `${cls} btn-disabled`, 'aria-disabled': 'true' }, label);
}

function levelCard(progress, level, index) {
  const status = levelStatus(progress, level.id);
  const locked = status === 'bloqueado';
  const best = progress.niveles[level.id].mejorNota;
  const previous = LEVELS[index - 1];

  return h(
    'article',
    { class: `level-card is-${status}`, 'data-testid': `nivel-${level.id}`, 'data-status': status },
    h(
      'div',
      { class: 'level-head' },
      h('span', { class: 'level-index' }, String(index + 1).padStart(2, '0')),
      h('h2', {}, level.nombre),
      h('span', { class: `badge badge-${status}` }, STATUS_LABEL[status]),
    ),
    h(
      'p',
      { class: 'level-meta' },
      best == null ? 'Sin intentos' : `Mejor nota: ${best}`,
      ' · ',
      `Examen: ${EXAM_SIZE} preguntas, ${level.minutosExamen} min, aprueba con ${PASS_MARK}`,
    ),
    locked && previous
      ? h('p', { class: 'level-hint' }, `Aprueba el examen de ${previous.nombre} para desbloquearlo.`)
      : null,
    h(
      'div',
      { class: 'level-actions' },
      action('Practicar', paths.practice(level.id), !locked),
      action('Examen', paths.exam(level.id), !locked, true),
    ),
  );
}

export function renderHome(view, ctx) {
  const { progress } = ctx;
  const active = progress.examenActivo;

  mount(
    view,
    h('h1', {}, 'Niveles'),
    h(
      'p',
      { class: 'lead' },
      'Preguntas de JavaScript para leer código, encontrar errores y predecir resultados. Aprueba un examen para desbloquear el siguiente nivel.',
    ),
    h(
      'div',
      { class: 'stats' },
      h('div', { class: 'stat' }, h('span', { class: 'stat-value', 'data-testid': 'puntos-totales' }, progress.puntos), h('span', { class: 'stat-label' }, 'puntos')),
      h(
        'div',
        { class: 'stat' },
        h('span', { class: 'stat-value' }, LEVELS.filter((l) => levelStatus(progress, l.id) === 'aprobado').length, '/', LEVELS.length),
        h('span', { class: 'stat-label' }, 'niveles aprobados'),
      ),
    ),
    active
      ? h(
          'div',
          { class: 'notice', role: 'status', 'data-testid': 'examen-activo' },
          h('span', {}, `Tienes un examen de ${getLevel(active.nivel).nombre} en curso. El tiempo sigue corriendo.`),
          h('a', { class: 'btn btn-primary', href: paths.exam(active.nivel) }, 'Continuar examen'),
        )
      : null,
    h('div', { class: 'levels' }, LEVELS.map((level, i) => levelCard(progress, level, i))),
  );
}
