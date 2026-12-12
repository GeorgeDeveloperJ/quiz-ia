import { test, expect } from '@playwright/test';
import { QUESTIONS } from '../src/data/questions.js';

const basico = QUESTIONS.filter((q) => q.nivel === 'basico');
const correctText = (q) => q.opciones[q.correcta];
const wrongText = (q) => q.opciones.find((_, i) => i !== q.correcta);

async function choose(page, text) {
  await page.getByTestId('pregunta').locator('.option-text').getByText(text, { exact: true }).click();
}

test('a correct answer gives +10 only the first time', async ({ page }) => {
  await page.goto('/#/nivel/basico');
  await choose(page, correctText(basico[0]));
  await expect(page.getByTestId('feedback')).toContainText('Correcto · +10 pts');
  await expect(page.getByTestId('feedback')).toContainText(basico[0].explicacion);
  await expect(page.getByTestId('puntos')).toHaveText('10 pts');

  // Practice again from the start: same question, no new points.
  await page.reload();
  await choose(page, correctText(basico[0]));
  await expect(page.getByTestId('feedback')).toContainText('ya la habías acertado antes');
  await expect(page.getByTestId('puntos')).toHaveText('10 pts');
});

test('a wrong answer shows the correct one and the explanation', async ({ page }) => {
  await page.goto('/#/nivel/basico');
  await choose(page, wrongText(basico[0]));
  const fb = page.getByTestId('feedback');
  await expect(fb).toContainText('Incorrecto');
  await expect(fb).toContainText(correctText(basico[0]));
  await expect(fb).toContainText(basico[0].explicacion);
  await expect(page.getByTestId('pregunta').locator('.option.is-correct')).toHaveCount(1);
  await expect(page.getByTestId('puntos')).toHaveText('0 pts');
});

test('goes through all 10 questions with the keyboard and shows a summary', async ({ page }) => {
  await page.goto('/#/nivel/basico');
  for (let i = 0; i < basico.length; i++) {
    await expect(page.getByTestId('avance')).toHaveText(`${i + 1}/10`);
    await page.keyboard.press('1');
    await expect(page.getByTestId('feedback')).toBeVisible();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByTestId('resumen-practica')).toContainText(/Acertaste \d+ de 10/);
  await page.getByRole('button', { name: 'Repetir práctica' }).click();
  await expect(page.getByTestId('avance')).toHaveText('1/10');
});
