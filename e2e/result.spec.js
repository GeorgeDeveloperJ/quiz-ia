import { test, expect } from '@playwright/test';
import { QUESTIONS } from '../src/data/questions.js';

async function answerCurrent(page, correct) {
  const id = await page.getByTestId('pregunta').getAttribute('data-id');
  const q = QUESTIONS.find((x) => x.id === id);
  const text = correct ? q.opciones[q.correcta] : q.opciones.find((_, i) => i !== q.correcta);
  await page.getByTestId('pregunta').locator('.option-text').getByText(text, { exact: true }).click();
}

async function takeExam(page, nivel, correctCount) {
  await page.goto(`/#/examen/${nivel}`);
  await page.getByTestId('comenzar').click();
  for (let i = 0; i < 8; i++) {
    await page.getByTestId(`celda-${i}`).click();
    await answerCurrent(page, i < correctCount);
  }
  await page.getByTestId('entregar').click();
  await expect(page).toHaveURL(/#\/resultado$/);
}

test('passing Básico shows the unlock and Intermedio opens on the home screen', async ({ page }) => {
  await takeExam(page, 'basico', 6);
  await expect(page.getByTestId('nota')).toHaveText('75');
  await expect(page.getByTestId('veredicto')).toHaveText('✓ Aprobado');
  await expect(page.getByTestId('resultado')).toContainText('6 de 8 correctas');
  await expect(page.getByTestId('resultado')).toContainText('+75 pts');
  await expect(page.getByTestId('desbloqueo')).toContainText('Intermedio');
  await expect(page.getByTestId('revision').locator('.review-item')).toHaveCount(8);
  await expect(page.getByTestId('revision').locator('.review-item.is-bad')).toHaveCount(2);

  await page.getByRole('link', { name: 'Niveles' }).first().click();
  await expect(page.getByTestId('nivel-basico')).toHaveAttribute('data-status', 'aprobado');
  await expect(page.getByTestId('nivel-intermedio')).toHaveAttribute('data-status', 'disponible');
  await page.getByTestId('nivel-intermedio').getByRole('link', { name: 'Practicar' }).click();
  await expect(page).toHaveURL(/#\/nivel\/intermedio$/);
});

test('failing shows Suspendido and does not unlock', async ({ page }) => {
  await takeExam(page, 'basico', 5);
  await expect(page.getByTestId('nota')).toHaveText('63');
  await expect(page.getByTestId('veredicto')).toHaveText('✗ Suspendido');
  await expect(page.getByTestId('desbloqueo')).toHaveCount(0);
  await page.goto('/');
  await expect(page.getByTestId('nivel-intermedio')).toHaveAttribute('data-status', 'bloqueado');
});

test('without a recent exam the result page explains where to look', async ({ page }) => {
  await page.goto('/#/resultado');
  await expect(page.locator('#view')).toContainText('No hay un examen recién terminado');
});
