import { createInitialProgress } from '../src/core/progress.js';

/**
 * Seeds saved progress before the app loads. It only writes once per test
 * (tracked in sessionStorage), so reloading keeps whatever the app saved.
 */
export async function seedProgress(page, progress) {
  await page.addInitScript((saved) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.setItem('quiz-ia:v1', JSON.stringify({ version: 1, progress: saved }));
    sessionStorage.setItem('seeded', '1');
  }, progress);
}

export function progressWith(overrides = {}) {
  const base = createInitialProgress();
  return { ...base, ...overrides, niveles: { ...base.niveles, ...overrides.niveles } };
}
