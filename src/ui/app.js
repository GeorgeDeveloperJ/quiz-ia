import { h } from './dom.js';
import { parseRoute, guardRoute, paths } from './router.js';
import { screens } from './screens/index.js';

/**
 * App shell: owns the progress state, the layout and hash routing.
 * Screens get a context `ctx` and render into the view element; they may
 * return a cleanup function that runs before the next screen renders.
 */
export function createApp({ root, storage, bank, now = () => Date.now(), rng = Math.random }) {
  const puntos = h('span', { class: 'puntos', 'data-testid': 'puntos' });
  const view = h('main', { class: 'view', id: 'view', tabindex: '-1' });

  const header = h(
    'header',
    { class: 'topbar' },
    h('a', { class: 'brand', href: paths.home() }, h('span', { class: 'brand-mark' }, '{ }'), ' Quiz IA'),
    h(
      'nav',
      { class: 'nav', 'aria-label': 'Principal' },
      h('a', { href: paths.home() }, 'Niveles'),
      h('a', { href: paths.games() }, 'Juegos'),
      h('a', { href: paths.progress() }, 'Progreso'),
    ),
    puntos,
  );
  const storageWarning = storage.available
    ? null
    : h(
        'p',
        { class: 'storage-warning', role: 'status', 'data-testid': 'aviso-almacenamiento' },
        'Este navegador no permite guardar datos: tu progreso solo dura mientras la pestaña esté abierta.',
      );
  root.replaceChildren(...[header, storageWarning, view].filter(Boolean));

  let cleanup = null;

  const ctx = {
    storage,
    bank,
    now,
    rng,
    progress: storage.load(),
    lastResult: null,
    setProgress(next) {
      ctx.progress = next;
      storage.save(next);
      updateHeader();
    },
    navigate(hash) {
      if (location.hash === hash) render();
      else location.hash = hash;
    },
    rerender: () => render(),
  };

  function updateHeader() {
    puntos.textContent = `${ctx.progress.puntos} pts`;
  }

  function render() {
    const route = guardRoute(parseRoute(location.hash), ctx.progress);
    if (route.redirect && location.hash !== paths.home() && location.hash !== '') {
      history.replaceState(null, '', paths.home());
    }
    if (typeof cleanup === 'function') cleanup();
    cleanup = null;
    view.replaceChildren();
    view.dataset.screen = route.name;
    for (const link of header.querySelectorAll('nav a')) {
      const active = location.hash === link.getAttribute('href') || (route.name === 'home' && link.getAttribute('href') === '#/');
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    cleanup = screens[route.name](view, ctx, route.params);
    updateHeader();
  }

  window.addEventListener('hashchange', render);
  render();
  return ctx;
}
