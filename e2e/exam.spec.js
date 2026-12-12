import { test, expect } from '@playwright/test';
import { QUESTIONS } from '../src/data/questions.js';
import { seedProgress, progressWith } from './helpers.js';

const saved = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('quiz-ia:v1') ?? 'null')?.progress ?? null);

/** Text of the correct option for the question currently on screen. */
async function correctTextOnScreen(page) {
  const id = await page.getByTestId('pregunta').getAttribute('data-id');
  const q = QUESTIONS.find((x) => x.id === id);
  return q.opciones[q.correcta];
}

async function answerCorrectly(page) {
  const text = await correctTextOnScreen(page);
  await page.getByTestId('pregunta').locator('.option-text').getByText(text, { exact: true }).click();
}

test('start, answer, navigate and submit with confirmation', async ({ page }) => {
  await page.goto('/#/examen/basico');
  await page.getByTestId('comenzar').click();
  await expect(page.getByTestId('temporizador')).toHaveText(/0[45]:\d\d/);
  await expect(page.getByTestId('sin-responder')).toHaveText('8 sin responder');

  await answerCorrectly(page);
  await expect(page.getByTestId('celda-0')).toHaveClass(/is-answered/);
  await page.getByTestId('siguiente').click();
  await expect(page.getByTestId('celda-1')).toHaveAttribute('aria-current', 'step');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('celda-0')).toHaveAttribute('aria-current', 'step');

  // Change the answer of question 1 with the keyboard, then put it back.
  await page.keyboard.press('2');
  await answerCorrectly(page);
  await expect(page.getByTestId('sin-responder')).toHaveText('7 sin responder');

  await page.getByTestId('entregar').click();
  await expect(page.getByTestId('confirmar')).toContainText('7 preguntas sin responder');
  await page.getByTestId('confirmar-no').click();
  await expect(page.getByTestId('confirmar')).toHaveCount(0);

  await page.getByTestId('entregar').click();
  await page.getByTestId('confirmar-si').click();
  await expect(page).toHaveURL(/#\/resultado$/);
  const p = await saved(page);
  expect(p.examenActivo).toBeNull();
  expect(p.niveles.basico.mejorNota).toBe(13);
});

test('reloading does not restart the clock', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/examen/basico');
  await page.getByTestId('comenzar').click();
  await expect(page.getByTestId('temporizador')).toHaveText('05:00');
  await answerCorrectly(page);

  await page.clock.fastForward('02:00');
  await expect(page.getByTestId('temporizador')).toHaveText('03:00');

  await page.reload();
  const timer = page.getByTestId('temporizador');
  await expect(timer).not.toHaveText('05:00');
  const [mm] = (await timer.textContent()).split(':').map(Number);
  expect(mm).toBeLessThanOrEqual(3);
  // The answer given before the reload is still there.
  await expect(page.getByTestId('celda-0')).toHaveClass(/is-answered/);
});

test('submits automatically when time runs out', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/examen/basico');
  await page.getByTestId('comenzar').click();
  await answerCorrectly(page);
  await page.clock.fastForward('05:01');
  await expect(page).toHaveURL(/#\/resultado$/);
  const p = await saved(page);
  expect(p.examenActivo).toBeNull();
  expect(p.niveles.basico.mejorNota).toBe(13);
});

test('an exam whose deadline passed while closed is submitted on return', async ({ page }) => {
  await seedProgress(
    page,
    progressWith({
      examenActivo: {
        nivel: 'basico',
        inicio: Date.now() - 10 * 60_000,
        deadline: Date.now() - 5 * 60_000,
        preguntas: QUESTIONS.slice(0, 8).map((q) => ({ id: q.id, orden: [0, 1, 2, 3] })),
        respuestas: QUESTIONS.slice(0, 8).map((q, i) => (i < 6 ? q.correcta : null)),
      },
    }),
  );
  await page.goto('/#/examen/basico');
  await expect(page).toHaveURL(/#\/resultado$/);
  const p = await saved(page);
  expect(p.examenActivo).toBeNull();
  expect(p.niveles.basico.mejorNota).toBe(75);
  expect(p.niveles.intermedio.desbloqueado).toBe(true);
});

test('abandoning counts as submitting', async ({ page }) => {
  await page.goto('/#/examen/basico');
  await page.getByTestId('comenzar').click();
  await page.getByTestId('abandonar').click();
  await expect(page.getByTestId('confirmar')).toContainText('Abandonar cuenta como entregar');
  await page.getByTestId('confirmar-si').click();
  await expect(page).toHaveURL(/#\/resultado$/);
  expect((await saved(page)).niveles.basico.mejorNota).toBe(0);
});

test('keys do nothing on the intro screen', async ({ page }) => {
  await page.goto('/#/examen/basico');
  await page.keyboard.press('1');
  await expect(page.getByTestId('examen-intro')).toBeVisible();
  expect(await saved(page)).toBeNull();
});

test('another level cannot start while an exam is in progress', async ({ page }) => {
  await seedProgress(
    page,
    progressWith({
      niveles: { basico: { desbloqueado: true, mejorNota: 75 }, intermedio: { desbloqueado: true, mejorNota: null } },
      examenActivo: {
        nivel: 'basico',
        inicio: Date.now(),
        deadline: Date.now() + 5 * 60_000,
        preguntas: [{ id: 'b01', orden: [0, 1, 2, 3] }],
        respuestas: [null],
      },
    }),
  );
  await page.goto('/#/examen/intermedio');
  await expect(page.getByTestId('otro-examen')).toContainText('Básico');
  await page.keyboard.press('1');
  expect((await saved(page)).examenActivo.respuestas).toEqual([null]);
  await page.getByRole('link', { name: 'Continuar examen de Básico' }).click();
  await expect(page.getByTestId('temporizador')).toBeVisible();
});
