import { test, expect } from '@playwright/test';

test('shows the statement, highlighted code and 4 options', async ({ page }) => {
  await page.goto('/e2e/fixtures/question.html?id=b02');
  const q = page.getByTestId('pregunta');
  await expect(q).toContainText('Predice la salida');
  await expect(q).toContainText('Pregunta 1 de 10');
  await expect(q.locator('pre.code code.hljs')).toContainText('b.push(4)');
  await expect(q.locator('pre.code .hljs-keyword').first()).toHaveText('const');
  await expect(q.getByRole('button')).toHaveCount(4);
});

test('click and keys 1–4 choose an option', async ({ page }) => {
  await page.goto('/e2e/fixtures/question.html?id=b02');
  await page.getByTestId('opcion-2').click();
  await expect(page.getByTestId('opcion-2')).toHaveAttribute('aria-pressed', 'true');

  await page.keyboard.press('4');
  await expect(page.getByTestId('opcion-3')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('opcion-2')).toHaveAttribute('aria-pressed', 'false');

  await page.keyboard.press('1');
  await expect(page.getByTestId('opcion-0')).toHaveAttribute('aria-pressed', 'true');

  await page.keyboard.press('5');
  await page.keyboard.press('Control+2');
  await expect(page.getByTestId('opcion-0')).toHaveAttribute('aria-pressed', 'true');
});

test('reveal marks the correct option and locks the options', async ({ page }) => {
  await page.goto('/e2e/fixtures/question.html?id=b02&reveal');
  await expect(page.getByTestId('opcion-0')).toHaveClass(/is-correct/);
  await expect(page.getByTestId('opcion-1')).toBeDisabled();
});
