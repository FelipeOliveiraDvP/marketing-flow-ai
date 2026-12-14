import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('switches the analytics period and exports the selected report', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL('/dashboard');

  const metrics = page.getByRole('region', { name: 'Indicadores principais' });
  const channels = page.getByRole('region', { name: 'Distribuição por canal' });
  const recent = page.getByRole('table', { name: 'Conversas recentes' });

  await expect(page.getByRole('radio', { name: '7 dias' })).toBeChecked();
  await expect(metrics.getByText('3.842', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Volume de conversas por dia' })).toBeVisible();
  await expect(recent.getByRole('rowheader', { name: 'Lucas Mendes' })).toBeVisible();

  await page.getByRole('radio', { name: '7 dias' }).press('ArrowRight');
  await expect(page.getByRole('radio', { name: '30 dias' })).toBeChecked();
  await expect(metrics.getByText('16.490', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Volume de conversas por semana' })).toBeVisible();
  await expect(channels.getByText('8.905 (54%)')).toBeVisible();

  await page.getByText('90 dias', { exact: true }).click();
  await expect(metrics.getByText('48.120', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Volume de conversas a cada 15 dias' })
  ).toBeVisible();
  await expect(channels.getByText('25.022 (52%)')).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Exportar relatório' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('dashboard-analitico-90-dias.csv');
  const csv = await readFile(await download.path(), 'utf8');
  expect(csv).toContain('"Total de conversas";"48.120"');
  expect(csv).toContain('"Dias 76–90";"6300";"Resolvidas pela IA"');
  expect(csv).toContain('"WhatsApp Business";"25022";"52%"');
  expect(csv).toContain('"Conversas recentes";"Lucas Mendes"');
});
