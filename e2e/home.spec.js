import { test, expect } from '@playwright/test';
import { seedProgress, progressWith } from './helpers.js';

test('fresh progress: only Básico available, 0 points', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('nivel-basico')).toHaveAttribute('data-status', 'disponible');
  await expect(page.getByTestId('nivel-intermedio')).toHaveAttribute('data-status', 'bloqueado');
  await expect(page.getByTestId('nivel-avanzado')).toHaveAttribute('data-status', 'bloqueado');
  await expect(page.getByTestId('puntos-totales')).toHaveText('0');
  await expect(page.getByTestId('nivel-intermedio').getByRole('link')).toHaveCount(0);
  await expect(page.getByTestId('examen-activo')).toHaveCount(0);
  await expect(page.locator('#view')).not.toContainText('null');
});

test('reflects saved progress after reload', async ({ page }) => {
  await seedProgress(
    page,
    progressWith({
      puntos: 95,
      niveles: {
        basico: { desbloqueado: true, mejorNota: 75 },
        intermedio: { desbloqueado: true, mejorNota: 50 },
      },
    }),
  );
  await page.goto('/');
  const check = async () => {
    await expect(page.getByTestId('nivel-basico')).toHaveAttribute('data-status', 'aprobado');
    await expect(page.getByTestId('nivel-basico')).toContainText('Mejor nota: 75');
    await expect(page.getByTestId('nivel-intermedio')).toHaveAttribute('data-status', 'disponible');
    await expect(page.getByTestId('nivel-avanzado')).toHaveAttribute('data-status', 'bloqueado');
    await expect(page.getByTestId('puntos-totales')).toHaveText('95');
    await expect(page.getByTestId('puntos')).toHaveText('95 pts');
  };
  await check();
  await page.reload();
  await check();
});

test('offers to continue an active exam', async ({ page }) => {
  await seedProgress(
    page,
    progressWith({
      examenActivo: {
        nivel: 'basico',
        inicio: Date.now(),
        deadline: Date.now() + 5 * 60_000,
        preguntas: [{ id: 'b01', orden: [0, 1, 2, 3] }],
        respuestas: [null],
      },
    }),
  );
  await page.goto('/');
  const notice = page.getByTestId('examen-activo');
  await expect(notice).toContainText('Básico');
  await notice.getByRole('link', { name: 'Continuar examen' }).click();
  await expect(page).toHaveURL(/#\/examen\/basico$/);
});
