import { h, mount } from '../dom.js';
import { renderHome } from './home.js';
import { renderPractice } from './practice.js';
import { renderExam } from './exam.js';
import { renderResult } from './result.js';
import { renderProgress } from './progress.js';

// Placeholder screens; each one is replaced by its own module in later steps.
const placeholder = (title) => (view) => {
  mount(view, h('h1', {}, title), h('p', { class: 'muted' }, 'Próximamente.'));
};

export const screens = {
  home: renderHome,
  practice: renderPractice,
  exam: renderExam,
  result: renderResult,
  games: placeholder('Juegos'),
  timeAttack: placeholder('Contrarreloj'),
  trueFalse: placeholder('Verdadero o Falso'),
  progress: renderProgress,
};
