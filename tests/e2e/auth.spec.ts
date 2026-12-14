import { expect, test } from '@playwright/test';

test('signs in, restores the tab session and signs out', async ({ page, isMobile }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/login');
  await expect(page.getByLabel('E-mail')).toHaveValue('admin@email.com');
  await expect(page.getByLabel(/^Senha/)).toHaveValue('Asdf@1234');

  await page.getByLabel('E-mail').press('Enter');
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByRole('heading', { name: 'Dashboard Analítico' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Dashboard Analítico' })).toBeVisible();

  const nav = page.getByRole('navigation', { name: 'Navegação principal' });
  if (isMobile) {
    const menu = page.getByRole('button', { name: 'Abrir menu' });
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.press('Enter');
    await expect(nav.getByRole('button', { name: 'Painel' })).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
  } else {
    await expect(nav.getByRole('button', { name: 'Painel' })).toBeInViewport();
  }

  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page).toHaveURL('/login');
  await page.goto('/dashboard');
  await expect(page).toHaveURL('/login');
});

test('shows a mock API error and lets the user retry', async ({ page }) => {
  await page.goto('/login');
  const password = page.getByLabel(/^Senha/);
  const submit = page.getByRole('button', { name: 'Entrar' });
  await password.fill('incorrect');
  await submit.click();
  await expect(page.getByRole('alert')).toHaveText('E-mail ou senha incorretos.');
  await password.fill('Asdf@1234');
  await submit.click();
  await expect(page).toHaveURL('/dashboard');
});

test('unknown routes offer a way back', async ({ page }) => {
  await page.goto('/not-a-route');
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(page).toHaveURL('/login');
});
