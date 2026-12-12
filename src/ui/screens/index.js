import { h } from '../dom.js';

// Placeholder screens; each one is replaced by its own module in later steps.
const placeholder = (title) => (view) => {
  view.append(h('h1', {}, title), h('p', { class: 'muted' }, 'Próximamente.'));
};

export const screens = {
  home: placeholder('Niveles'),
  practice: placeholder('Práctica'),
  exam: placeholder('Examen'),
  result: placeholder('Resultado'),
  games: placeholder('Juegos'),
  timeAttack: placeholder('Contrarreloj'),
  trueFalse: placeholder('Verdadero o Falso'),
  progress: placeholder('Progreso'),
};
