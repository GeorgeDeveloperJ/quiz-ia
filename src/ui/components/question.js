import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import { h } from '../dom.js';

hljs.registerLanguage('javascript', javascript);

export const TYPE_LABEL = {
  salida: 'Predice la salida',
  error: 'Encuentra el error',
  completar: 'Completa el código',
  comparar: 'Compara soluciones',
};

/** Highlighted, read-only code block. */
export function codeBlock(code) {
  const el = h('code', { class: 'hljs language-javascript' });
  // highlight.js escapes the source and only adds <span class="hljs-…"> tags,
  // so this innerHTML never contains markup from the question text itself.
  el.innerHTML = hljs.highlight(code, { language: 'javascript' }).value;
  return h('pre', { class: 'code' }, el);
}

/**
 * A question with its four options.
 * - selected: index chosen so far (or null)
 * - reveal: show which option is correct and lock the options
 * - onSelect(index): called on click (also wired to keys 1–4 by optionKeys)
 */
export function questionView(question, { selected = null, reveal = false, onSelect, number, total } = {}) {
  const options = question.opciones.map((text, i) => {
    let state = '';
    if (reveal && i === question.correcta) state = 'is-correct';
    else if (reveal && i === selected) state = 'is-wrong';
    else if (i === selected) state = 'is-selected';
    return h(
      'li',
      {},
      h(
        'button',
        {
          type: 'button',
          class: `option ${state}`,
          'data-testid': `opcion-${i}`,
          'aria-pressed': i === selected ? 'true' : 'false',
          disabled: reveal,
          onClick: () => onSelect?.(i),
        },
        h('kbd', { class: 'option-key' }, String(i + 1)),
        h('span', { class: 'option-text' }, text),
        state === 'is-correct' ? h('span', { class: 'option-mark', 'aria-label': 'correcta' }, '✓') : null,
        state === 'is-wrong' ? h('span', { class: 'option-mark', 'aria-label': 'incorrecta' }, '✗') : null,
      ),
    );
  });

  return h(
    'section',
    { class: 'question', 'data-testid': 'pregunta', 'data-id': question.id },
    h(
      'p',
      { class: 'question-meta' },
      h('span', { class: 'question-type' }, TYPE_LABEL[question.tipo] ?? question.tipo),
      number != null && total != null ? h('span', {}, `Pregunta ${number} de ${total}`) : null,
    ),
    h('p', { class: 'question-text' }, question.enunciado),
    question.codigo ? codeBlock(question.codigo) : null,
    h('ol', { class: 'options', 'aria-label': 'Opciones' }, options),
  );
}

/**
 * Keys 1–4 choose an option. Returns a cleanup function.
 * Ignored with modifier keys or while typing in a form field.
 */
export function optionKeys(onSelect) {
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
    const n = Number(e.key);
    if (Number.isInteger(n) && n >= 1 && n <= 4) {
      e.preventDefault();
      onSelect(n - 1);
    }
  }
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}
