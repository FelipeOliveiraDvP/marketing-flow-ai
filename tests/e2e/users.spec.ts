import { expect, test, type Page } from '@playwright/test';

async function signIn(page: Page) {
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page).toHaveURL('/dashboard');
}

async function applySearch(page: Page, search: string) {
  await page.getByRole('textbox', { name: 'Buscar por nome ou e-mail' }).fill(search);
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
}

test('opens users from private navigation and paginates filtered results', async ({
  page,
  isMobile,
}) => {
  await page.goto('/users');
  await expect(page).toHaveURL('/login');
  await signIn(page);
  if (isMobile) {
    await page.getByRole('button', { name: 'Abrir menu' }).press('Enter');
  }
  const entry = page
    .getByRole('navigation', { name: 'Navegação principal' })
    .getByRole('button', { name: 'Usuários' });
  await entry.press('Enter');
  await expect(page).toHaveURL('/users');
  if (isMobile) {
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    await page.getByRole('button', { name: 'Abrir menu' }).press('Enter');
  }
  await expect(entry).toHaveAttribute('aria-current', 'page');
  if (isMobile) {
    await page.keyboard.press('Escape');
  }
  await expect(page.getByText('Exibindo 1–10 de 36', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Página 2', exact: true }).press('Enter');
  await expect(page.getByText('Exibindo 11–20 de 36', { exact: true })).toBeVisible();

  await page.getByLabel('Situação').selectOption('inactive');
  await page.getByLabel('Ordenar por').selectOption('name_desc');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page.getByText('Exibindo 1–9 de 9', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Editar / }).first()).toHaveAccessibleName(
    'Editar Thiago Monteiro'
  );

  await applySearch(page, 'joao');
  await expect(page.getByText('Nenhum usuário encontrado')).toBeVisible();
  await page.getByLabel('Situação').selectOption('');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page.getByRole('button', { name: 'Editar João Dias' })).toBeVisible();
  await expect(page.getByText('Exibindo 1–1 de 1', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Limpar' }).click();
  await page.getByLabel('Usuários por página').selectOption('30');
  await expect(page.getByText('Exibindo 1–30 de 36', { exact: true })).toBeVisible();
});

test('creates, edits and deletes a user and surfaces an API field error', async ({
  page,
  isMobile,
}) => {
  await page.goto('/login');
  await signIn(page);
  await page.goto('/users');

  await applySearch(page, 'rosa.demo@example.com');
  await expect(page.getByText('Nenhum usuário encontrado')).toBeVisible();
  await page.getByRole('button', { name: 'Novo usuário' }).press('Enter');
  const editor = page.getByRole('dialog');
  const name = editor.getByRole('textbox', { name: 'Nome' });
  const email = editor.getByRole('textbox', { name: 'E-mail' });
  await expect(name).toBeFocused();
  await editor.getByRole('button', { name: 'Cadastrar usuário' }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription('Informe um nome com pelo menos 2 caracteres.');
  await name.fill('Rosa Demo');
  await email.fill('ANA.ALMEIDA@example.com');
  await editor.getByRole('button', { name: 'Cadastrar usuário' }).click();
  await expect(email).toHaveAccessibleDescription('O e-mail informado já está cadastrado.');
  await expect(email).toBeFocused();
  await expect(name).toHaveValue('Rosa Demo');

  await email.fill('rosa.demo@example.com');
  await editor.getByRole('button', { name: 'Cadastrar usuário' }).click();
  await expect(editor).toBeHidden();
  await page.getByRole('button', { name: 'Editar Rosa Demo' }).click();
  await expect(name).toHaveValue('Rosa Demo');
  await name.fill('Rosa Atualizada');
  await editor.getByLabel('Situação').selectOption('inactive');
  await editor.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(editor).toBeHidden();
  const results = page.getByRole(isMobile ? 'list' : 'table', { name: 'Usuários cadastrados' });
  await expect(results.getByText('Inativo', { exact: true })).toBeVisible();

  const remove = page.getByRole('button', { name: 'Excluir Rosa Atualizada' });
  await remove.click();
  const confirmation = page.getByRole('dialog', { name: 'Excluir usuário' });
  await expect(confirmation.getByRole('button', { name: 'Cancelar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(confirmation).toBeHidden();
  await expect(remove).toBeFocused();
  await remove.click();
  await confirmation.getByRole('button', { name: 'Excluir usuário' }).click();
  await expect(page.getByText('Nenhum usuário encontrado')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Novo usuário' })).toBeFocused();
});

test('returns to the previous page after deleting the last matching item on a page', async ({
  page,
}) => {
  await page.goto('/login');
  await signIn(page);
  await page.goto('/users');

  for (const name of [
    'Natália Vieira',
    'Marcela Teixeira',
    'Luís Souza',
    'Júlia Soares',
    'Inês Silva',
    'Helena Santos',
  ]) {
    await page.getByRole('button', { name: 'Página 4', exact: true }).click();
    await page.getByRole('button', { name: `Excluir ${name}` }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Excluir usuário' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  }
  await expect(page.getByText('Exibindo 21–30 de 30', { exact: true })).toBeVisible();
});
