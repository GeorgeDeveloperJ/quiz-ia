import { h, mount } from '../dom.js';
import { paths } from '../router.js';
import { getLevel } from '../../core/levels.js';
import { PASS_MARK } from '../../core/grading.js';
import {
  EXAM_SIZE,
  beginExam,
  finishExam,
  answerQuestion,
  examQuestions,
  remainingMs,
  isExpired,
  unansweredCount,
} from '../../core/exam.js';
import { questionView, optionKeys } from '../components/question.js';

export function formatTime(ms) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Exam screen. The session lives in progress.examenActivo (saved on every
 * answer), so a reload resumes it with the clock still running from the
 * saved deadline. Manual submit, abandon and timeout all go through finish().
 */
export function renderExam(view, ctx, { nivel }) {
  const level = getLevel(nivel);
  let index = null; // current question, chosen on first draw
  let confirming = null; // null | 'entregar' | 'abandonar'
  let timer = null;
  let stopKeys = null;
  let finished = false;

  const session = () => ctx.progress.examenActivo;

  function finish() {
    if (finished || !session()) return;
    finished = true;
    const r = finishExam(ctx.progress, ctx.bank, ctx.now());
    ctx.setProgress(r.progress);
    ctx.lastResult = { ...r.result, puntosGanados: r.puntosGanados, desbloqueado: r.desbloqueado };
    ctx.navigate(paths.result());
  }

  function start() {
    ctx.setProgress(beginExam(ctx.progress, { nivel, bank: ctx.bank, now: ctx.now(), rng: ctx.rng }));
    draw();
  }

  function answer(option) {
    const s = session();
    // Keys 1–4 are global: only answer while this level's exam is on screen.
    if (!s || s.nivel !== nivel || index == null || confirming) return;
    if (isExpired(s, ctx.now())) return finish();
    ctx.setProgress({ ...ctx.progress, examenActivo: answerQuestion(s, index, option, ctx.now()) });
    draw();
  }

  function go(i) {
    const n = session().preguntas.length;
    if (i < 0 || i >= n) return;
    index = i;
    confirming = null;
    draw();
  }

  function askSubmit() {
    if (unansweredCount(session()) > 0) {
      confirming = 'entregar';
      draw();
    } else {
      finish();
    }
  }

  function tick() {
    const s = session();
    if (!s) return;
    if (isExpired(s, ctx.now())) return finish();
    const el = view.querySelector('[data-testid="temporizador"]');
    if (el) {
      const left = remainingMs(s, ctx.now());
      el.textContent = formatTime(left);
      el.classList.toggle('is-low', left <= 60_000);
    }
  }

  function intro() {
    return h(
      'section',
      { class: 'summary', 'data-testid': 'examen-intro' },
      h('h1', {}, `Examen · ${level.nombre}`),
      h(
        'ul',
        { class: 'exam-rules' },
        h('li', {}, `${EXAM_SIZE} preguntas al azar del nivel.`),
        h('li', {}, `${level.minutosExamen} minutos. Al llegar a 0 se entrega solo; las preguntas sin responder cuentan como fallo.`),
        h('li', {}, `Apruebas con ${PASS_MARK} o más (al menos 6 de 8).`),
        h('li', {}, 'Puedes moverte entre preguntas y cambiar respuestas hasta entregar.'),
        h('li', {}, 'El tiempo sigue corriendo aunque recargues o cierres la pestaña.'),
      ),
      h(
        'div',
        { class: 'level-actions' },
        h('button', { type: 'button', class: 'btn btn-primary', onClick: start, 'data-testid': 'comenzar' }, 'Comenzar examen'),
        h('a', { class: 'btn', href: paths.practice(nivel) }, 'Practicar antes'),
      ),
    );
  }

  function otherExamActive(s) {
    const other = getLevel(s.nivel);
    return h(
      'section',
      { class: 'summary', 'data-testid': 'otro-examen' },
      h('h1', {}, `Examen · ${level.nombre}`),
      h('p', {}, `Tienes un examen de ${other.nombre} en curso. Termínalo o abandónalo antes de empezar otro.`),
      h(
        'div',
        { class: 'level-actions' },
        h('a', { class: 'btn btn-primary', href: paths.exam(s.nivel) }, `Continuar examen de ${other.nombre}`),
      ),
    );
  }

  function confirmBox() {
    const s = session();
    const text =
      confirming === 'entregar'
        ? `Te quedan ${unansweredCount(s)} preguntas sin responder. Contarán como fallo. ¿Entregar igualmente?`
        : 'Abandonar cuenta como entregar: se corrige lo que hayas respondido. ¿Abandonar el examen?';
    return h(
      'div',
      { class: 'notice', role: 'alertdialog', 'aria-label': 'Confirmar', 'data-testid': 'confirmar' },
      h('span', {}, text),
      h(
        'div',
        { class: 'level-actions' },
        h('button', { type: 'button', class: 'btn btn-primary', onClick: finish, 'data-testid': 'confirmar-si' }, confirming === 'entregar' ? 'Entregar' : 'Abandonar'),
        h('button', { type: 'button', class: 'btn', onClick: () => go(index), 'data-testid': 'confirmar-no' }, 'Seguir respondiendo'),
      ),
    );
  }

  function running(s) {
    const questions = examQuestions(s, ctx.bank);
    if (index == null) {
      const firstEmpty = s.respuestas.indexOf(null);
      index = firstEmpty === -1 ? 0 : firstEmpty;
    }
    const left = remainingMs(s, ctx.now());

    const grid = h(
      'nav',
      { class: 'exam-grid', 'aria-label': 'Preguntas' },
      questions.map((_, i) =>
        h(
          'button',
          {
            type: 'button',
            class: `grid-cell${i === index ? ' is-current' : ''}${s.respuestas[i] !== null ? ' is-answered' : ''}`,
            'aria-current': i === index ? 'step' : null,
            'aria-label': `Pregunta ${i + 1}${s.respuestas[i] !== null ? ', respondida' : ''}`,
            'data-testid': `celda-${i}`,
            onClick: () => go(i),
          },
          String(i + 1),
        ),
      ),
    );

    return [
      h(
        'div',
        { class: 'screen-head exam-head' },
        h('h1', {}, `Examen · ${level.nombre}`),
        h(
          'span',
          { class: `timer${left <= 60_000 ? ' is-low' : ''}`, role: 'timer', 'aria-label': 'Tiempo restante', 'data-testid': 'temporizador' },
          formatTime(left),
        ),
      ),
      grid,
      confirming ? confirmBox() : null,
      questionView(questions[index], {
        selected: s.respuestas[index],
        onSelect: answer,
        number: index + 1,
        total: questions.length,
      }),
      h(
        'div',
        { class: 'exam-nav' },
        h('button', { type: 'button', class: 'btn', onClick: () => go(index - 1), disabled: index === 0, 'data-testid': 'anterior' }, '← Anterior'),
        h('button', { type: 'button', class: 'btn', onClick: () => go(index + 1), disabled: index === questions.length - 1, 'data-testid': 'siguiente' }, 'Siguiente →'),
        h('span', { class: 'muted exam-count', 'data-testid': 'sin-responder' }, `${unansweredCount(s)} sin responder`),
        h('button', { type: 'button', class: 'btn btn-primary', onClick: askSubmit, 'data-testid': 'entregar' }, 'Entregar'),
      ),
      h(
        'p',
        { class: 'exam-abandon' },
        h('button', { type: 'button', class: 'link-button', onClick: () => {
              confirming = 'abandonar';
              draw();
            }, 'data-testid': 'abandonar' }, 'Abandonar examen'),
      ),
    ];
  }

  function draw() {
    const s = session();
    view.replaceChildren();
    if (!s) return mount(view, intro());
    if (s.nivel !== nivel) return mount(view, otherExamActive(s));
    mount(view, running(s));
  }

  function onKey(e) {
    const s = session();
    if (!s || s.nivel !== nivel || confirming) return;
    if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  }

  // Resuming after the deadline (e.g. the tab was closed) submits right away.
  const s0 = session();
  if (s0 && s0.nivel === nivel && isExpired(s0, ctx.now())) {
    finish();
    return () => {};
  }

  stopKeys = optionKeys(answer);
  window.addEventListener('keydown', onKey);
  timer = setInterval(tick, 250);
  draw();

  return () => {
    clearInterval(timer);
    stopKeys();
    window.removeEventListener('keydown', onKey);
  };
}
