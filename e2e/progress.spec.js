import { test, expect } from '@playwright/test';
import { seedProgress, progressWith } from './helpers.js';

const seeded = progressWith({
  puntos: 205,
  niveles: {
    basico: { desbloqueado: true, mejorNota: 88 },
    intermedio: { desbloqueado: true, mejorNota: 50 },
  },
  practicaAcertadas: ['b01', 'b02', 'b03'],
  records: { contrarreloj: 140, verdaderoFalso: 35 },
});

test('shows points, grades per level and records', async ({ page }) => {
  await seedProgress(page, seeded);
  await page.goto('/#/progreso');
  await expect(page.getByTestId('progreso-puntos')).toHaveText('205');
  await expect(page.getByTestId('record-contrarreloj')).toHaveText('140');
  await expect(page.getByTestId('record-verdadero-falso')).toHaveText('35');
  await expect(page.getByTestId('fila-basico')).toContainText('Aprobado');
  await expect(page.getByTestId('fila-basico')).toContainText('88');
  await expect(page.getByTestId('fila-basico')).toContainText('3/10');
  await expect(page.getByTestId('fila-intermedio')).toContainText('50');
  await expect(page.getByTestId('fila-avanzado')).toContainText('Bloqueado');
});

test('reset asks for confirmation and brings everything back to the start', async ({ page }) => {
  await seedProgress(page, seeded);
  await page.goto('/#/progreso');

  await page.getByTestId('reiniciar').click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByTestId('progreso-puntos')).toHaveText('205');

  await page.getByTestId('reiniciar').click();
  await page.getByTestId('reinicio-si').click();
  await expect(page.getByTestId('progreso-puntos')).toHaveText('0');
  await expect(page.getByTestId('record-contrarreloj')).toHaveText('0');
  await expect(page.getByTestId('puntos')).toHaveText('0 pts');

  await page.reload();
  await expect(page.getByTestId('progreso-puntos')).toHaveText('0');
  await page.goto('/');
  await expect(page.getByTestId('nivel-intermedio')).toHaveAttribute('data-status', 'bloqueado');
});

test('warns when the browser does not allow saving data', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('denied', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.getByTestId('aviso-almacenamiento')).toBeVisible();
  // The app still works in memory.
  await expect(page.getByTestId('nivel-basico')).toHaveAttribute('data-status', 'disponible');
});
