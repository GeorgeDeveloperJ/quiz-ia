import { h, mount } from '../dom.js';
import { paths } from '../router.js';
import { getLevel } from '../../core/levels.js';
import { shuffleOptions } from '../../core/shuffle.js';
import { applyPracticeAnswer } from '../../core/progress.js';
import { isEasterEgg } from '../../core/easterEgg.js';
import { questionView, optionKeys } from '../components/question.js';

/**
 * Practice: the level's questions one by one, no timer. Choosing an option
 * answers it, shows right/wrong and the explanation. Points only the first
 * time each question is answered correctly.
 */
export function renderPractice(view, ctx, { nivel }) {
  const level = getLevel(nivel);
  const questions = ctx.bank.filter((q) => q.nivel === nivel).map((q) => shuffleOptions(q, ctx.rng));
  let index = 0;
  let selected = null;
  let feedback = null; // { acierto, puntosGanados }
  let aciertos = 0;

  function answer(option) {
    if (feedback || index >= questions.length) return;
    const q = questions[index];
    selected = option;
    const acierto = option === q.correcta;
    if (acierto) aciertos++;
    const { progress, puntosGanados } = applyPracticeAnswer(ctx.progress, q.id, acierto);
    if (puntosGanados) ctx.setProgress(progress);
    feedback = { acierto, puntosGanados };
    draw();
    view.querySelector('.feedback')?.focus();
  }

  function next() {
    index++;
    selected = null;
    feedback = null;
    draw();
    view.querySelector('.option')?.focus();
  }

  function feedbackBox(q) {
    const { acierto, puntosGanados } = feedback;
    const title = acierto
      ? `✓ Correcto${puntosGanados ? ` · +${puntosGanados} pts` : ' · ya la habías acertado antes'}`
      : '✗ Incorrecto';
    return h(
      'div',
      { class: `feedback ${acierto ? 'is-ok' : 'is-bad'}`, role: 'status', tabindex: '-1', 'data-testid': 'feedback' },
      h('p', { class: 'feedback-title' }, title),
      acierto ? null : h('p', {}, 'Respuesta correcta: ', h('code', {}, q.opciones[q.correcta])),
      h('p', { class: 'feedback-text' }, q.explicacion),
      h(
        'button',
        { type: 'button', class: 'btn btn-primary', onClick: next, 'data-testid': 'siguiente' },
        index + 1 < questions.length ? 'Siguiente →' : 'Ver resumen',
      ),
    );
  }

  function easterEgg() {
    return h(
      'div',
      { class: 'easter-egg', role: 'status', 'data-testid': 'easter-egg' },
      h('p', { class: 'easter-egg-title' }, '🐞 ¡Encontraste el huevo de pascua!'),
      h(
        'p',
        {},
        'Todas las preguntas de Avanzado a la primera. Como diría Giorno Giovanna: «Yo tengo un sueño»… y acabas de cumplirlo.',
      ),
      h('pre', { class: 'code' }, h('code', {}, "console.log('MUDA'.repeat(7)); // lo que valieron los bugs contra ti")),
    );
  }

  function summary() {
    return h(
      'section',
      { class: 'summary', 'data-testid': 'resumen-practica' },
      h('h2', {}, `Acertaste ${aciertos} de ${questions.length}`),
      h('p', { class: 'muted' }, 'Los puntos de práctica solo se ganan la primera vez que aciertas cada pregunta.'),
      isEasterEgg(nivel, aciertos, questions.length) ? easterEgg() : null,
      h(
        'div',
        { class: 'level-actions' },
        h('button', { type: 'button', class: 'btn', onClick: () => ctx.rerender() }, 'Repetir práctica'),
        h('a', { class: 'btn btn-primary', href: paths.exam(nivel) }, 'Ir al examen'),
        h('a', { class: 'btn', href: paths.home() }, 'Niveles'),
      ),
    );
  }

  function draw() {
    view.replaceChildren();
    const done = index >= questions.length;
    mount(
      view,
      h(
        'div',
        { class: 'screen-head' },
        h('h1', {}, `Práctica · ${level.nombre}`),
        h('span', { class: 'muted', 'data-testid': 'avance' }, `${Math.min(index + 1, questions.length)}/${questions.length}`),
      ),
      done
        ? summary()
        : [
            questionView(questions[index], {
              selected,
              reveal: Boolean(feedback),
              onSelect: answer,
            }),
            feedback ? feedbackBox(questions[index]) : null,
          ],
    );
  }

  function onKey(e) {
    if (e.key === 'Enter' && feedback && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      next();
    }
  }

  const stopKeys = optionKeys(answer);
  window.addEventListener('keydown', onKey);
  draw();
  return () => {
    stopKeys();
    window.removeEventListener('keydown', onKey);
  };
}
