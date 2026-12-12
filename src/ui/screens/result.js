import { h, mount } from '../dom.js';
import { paths } from '../router.js';
import { getLevel } from '../../core/levels.js';
import { questionView } from '../components/question.js';
import { formatTime } from './exam.js';

/** Result of the exam just finished (kept in memory in ctx.lastResult). */
export function renderResult(view, ctx) {
  const r = ctx.lastResult;
  if (!r) {
    mount(
      view,
      h('h1', {}, 'Resultado'),
      h('p', { class: 'muted' }, 'No hay un examen recién terminado. Tus mejores notas están en Progreso.'),
      h('div', { class: 'level-actions' }, h('a', { class: 'btn btn-primary', href: paths.home() }, 'Ir a niveles'), h('a', { class: 'btn', href: paths.progress() }, 'Ver progreso')),
    );
    return;
  }

  const level = getLevel(r.nivel);
  const unlocked = r.desbloqueado ? getLevel(r.desbloqueado) : null;

  mount(
    view,
    h('h1', {}, `Resultado · ${level.nombre}`),
    h(
      'section',
      { class: `result-card ${r.aprobado ? 'is-ok' : 'is-bad'}`, 'data-testid': 'resultado' },
      h('div', { class: 'result-grade' }, h('span', { class: 'result-nota', 'data-testid': 'nota' }, r.nota), h('span', { class: 'muted' }, '/100')),
      h(
        'div',
        { class: 'result-info' },
        h('p', { class: 'result-verdict', 'data-testid': 'veredicto' }, r.aprobado ? '✓ Aprobado' : '✗ Suspendido'),
        h(
          'p',
          { class: 'muted' },
          `${r.aciertos} de ${r.total} correctas · tiempo ${formatTime(r.tiempoUsadoMs)}`,
          r.puntosGanados ? ` · +${r.puntosGanados} pts` : ' · sin puntos nuevos (no superaste tu mejor nota)',
        ),
      ),
    ),
    unlocked
      ? h(
          'div',
          { class: 'notice is-unlock', role: 'status', 'data-testid': 'desbloqueo' },
          h('span', {}, `🔓 ¡Has desbloqueado el nivel ${unlocked.nombre}!`),
          h('a', { class: 'btn btn-primary', href: paths.practice(unlocked.id) }, `Practicar ${unlocked.nombre}`),
        )
      : null,
    h(
      'div',
      { class: 'level-actions' },
      h('a', { class: 'btn', href: paths.exam(r.nivel) }, 'Repetir examen'),
      h('a', { class: 'btn', href: paths.practice(r.nivel) }, 'Practicar'),
      h('a', { class: 'btn', href: paths.home() }, 'Niveles'),
    ),
    h('h2', { class: 'review-title' }, 'Revisión'),
    h(
      'ol',
      { class: 'review', 'data-testid': 'revision' },
      r.revision.map(({ pregunta, respuesta, acierto }, i) =>
        h(
          'li',
          { class: `review-item ${acierto ? 'is-ok' : 'is-bad'}` },
          questionView(pregunta, { selected: respuesta, reveal: true, number: i + 1, total: r.total }),
          h(
            'div',
            { class: `feedback ${acierto ? 'is-ok' : 'is-bad'}` },
            h('p', { class: 'feedback-title' }, acierto ? '✓ Correcta' : respuesta === null ? '✗ Sin responder' : '✗ Incorrecta'),
            h('p', { class: 'feedback-text' }, pregunta.explicacion),
          ),
        ),
      ),
    ),
  );
}
