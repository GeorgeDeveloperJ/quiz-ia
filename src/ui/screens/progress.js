import { h, mount } from '../dom.js';
import { paths } from '../router.js';
import { LEVELS } from '../../core/levels.js';
import { levelStatus } from '../../core/progress.js';

const STATUS = { bloqueado: '🔒 Bloqueado', disponible: 'Disponible', aprobado: '✅ Aprobado' };

/** Points, grades per level, game records and "Reiniciar progreso". */
export function renderProgress(view, ctx) {
  let confirming = false;

  function reset() {
    ctx.lastResult = null;
    ctx.setProgress(ctx.storage.reset());
    confirming = false;
    draw();
  }

  function draw() {
    const p = ctx.progress;
    const practiced = (nivel) => ctx.bank.filter((q) => q.nivel === nivel && p.practicaAcertadas.includes(q.id)).length;
    const total = (nivel) => ctx.bank.filter((q) => q.nivel === nivel).length;

    view.replaceChildren();
    mount(
      view,
      h('h1', {}, 'Progreso'),
      h(
        'div',
        { class: 'stats' },
        h('div', { class: 'stat' }, h('span', { class: 'stat-value', 'data-testid': 'progreso-puntos' }, p.puntos), h('span', { class: 'stat-label' }, 'puntos')),
        h('div', { class: 'stat' }, h('span', { class: 'stat-value', 'data-testid': 'record-contrarreloj' }, p.records.contrarreloj), h('span', { class: 'stat-label' }, 'récord Contrarreloj')),
        h('div', { class: 'stat' }, h('span', { class: 'stat-value', 'data-testid': 'record-verdadero-falso' }, p.records.verdaderoFalso), h('span', { class: 'stat-label' }, 'récord Verdadero o Falso')),
      ),
      h(
        'table',
        { class: 'progress-table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Nivel'), h('th', {}, 'Estado'), h('th', {}, 'Mejor nota'), h('th', {}, 'Práctica acertada'))),
        h(
          'tbody',
          {},
          LEVELS.map((l) =>
            h(
              'tr',
              { 'data-testid': `fila-${l.id}` },
              h('th', { scope: 'row' }, l.nombre),
              h('td', {}, STATUS[levelStatus(p, l.id)]),
              h('td', { class: 'mono' }, p.niveles[l.id].mejorNota ?? '—'),
              h('td', { class: 'mono' }, `${practiced(l.id)}/${total(l.id)}`),
            ),
          ),
        ),
      ),
      h(
        'section',
        { class: 'danger-zone' },
        h('h2', {}, 'Reiniciar progreso'),
        h('p', { class: 'muted' }, 'Borra puntos, notas, niveles desbloqueados, récords y cualquier examen en curso. No se puede deshacer.'),
        confirming
          ? h(
              'div',
              { class: 'notice', role: 'alertdialog', 'aria-label': 'Confirmar reinicio', 'data-testid': 'confirmar-reinicio' },
              h('span', {}, '¿Seguro que quieres borrar todo tu progreso?'),
              h(
                'div',
                { class: 'level-actions' },
                h('button', { type: 'button', class: 'btn btn-danger', onClick: reset, 'data-testid': 'reinicio-si' }, 'Sí, borrar todo'),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'btn',
                    onClick: () => {
                      confirming = false;
                      draw();
                    },
                  },
                  'Cancelar',
                ),
              ),
            )
          : h(
              'button',
              {
                type: 'button',
                class: 'btn btn-danger',
                'data-testid': 'reiniciar',
                onClick: () => {
                  confirming = true;
                  draw();
                },
              },
              'Reiniciar progreso',
            ),
      ),
      h('p', {}, h('a', { href: paths.home() }, '← Volver a niveles')),
    );
  }

  draw();
}
