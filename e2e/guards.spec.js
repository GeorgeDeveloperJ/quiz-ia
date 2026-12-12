import { test, expect } from '@playwright/test';

test('a locked level typed in the URL redirects home', async ({ page }) => {
  await page.goto('/#/examen/avanzado');
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.locator('#view')).toHaveAttribute('data-screen', 'home');

  await page.goto('/#/nivel/intermedio');
  await expect(page).toHaveURL(/#\/$/);
});

test('unknown paths redirect home', async ({ page }) => {
  await page.goto('/#/no-existe');
  await expect(page).toHaveURL(/#\/$/);
});

test('an unlocked level opens', async ({ page }) => {
  await page.goto('/#/nivel/basico');
  await expect(page.locator('#view')).toHaveAttribute('data-screen', 'practice');
});
