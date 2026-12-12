import { test, expect } from '@playwright/test';

test('the app loads without console errors and navigates', async ({ page }) => {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await expect(page.getByRole('link', { name: /Quiz IA/ })).toBeVisible();
  await expect(page.getByTestId('puntos')).toHaveText('0 pts');

  await page.getByRole('link', { name: 'Juegos' }).click();
  await expect(page).toHaveURL(/#\/juegos$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Juegos');

  await page.getByRole('link', { name: 'Progreso' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Progreso');

  expect(errors).toEqual([]);
});
