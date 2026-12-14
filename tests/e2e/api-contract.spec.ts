import { expect, test, type Page } from '@playwright/test';

async function requestApi(page: Page, path: string, method = 'GET', body?: string) {
  return page.evaluate(
    async ({ path, method, body }) => {
      const response = await fetch(path, {
        method,
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body,
      });
      const text = await response.text();
      return { status: response.status, body: text ? (JSON.parse(text) as unknown) : null };
    },
    { path, method, body }
  );
}

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
});

test('returns effective pagination and rejects invalid query parameters', async ({ page }) => {
  const first = await requestApi(page, '/api/users');
  expect(first).toEqual({
    status: 200,
    body: {
      page: 1,
      page_size: 30,
      total: 36,
      order_by: 'created_at',
      sort_direction: 'asc',
      items: expect.arrayContaining([
        expect.objectContaining({
          name: 'Ana Almeida',
          created_at: expect.any(String),
          status: 'active',
        }),
      ]),
    },
  });
  expect(first.body).toHaveProperty('items.length', 30);

  expect(
    await requestApi(
      page,
      '/api/users?status=inactive&page=9&page_size=2&order_by=name&sort_direction=desc'
    )
  ).toEqual({
    status: 200,
    body: { items: [], total: 9, page: 9, page_size: 2, order_by: 'name', sort_direction: 'desc' },
  });

  const invalid = await requestApi(
    page,
    '/api/users?page=0&page_size=101&order_by=email&sort_direction=DESC&status=active&status=inactive'
  );
  expect(invalid).toEqual({
    status: 400,
    body: {
      code: 'INVALID_INPUT',
      message: expect.any(String),
      errors: expect.arrayContaining([
        { page: expect.any(String) },
        { page_size: expect.any(String) },
        { order_by: expect.any(String) },
        { sort_direction: expect.any(String) },
        { status: expect.any(String) },
      ]),
    },
  });
  expect(await requestApi(page, '/api/users?pageSize=10')).toMatchObject({
    status: 400,
    body: { code: 'INVALID_INPUT', errors: [] },
  });
});

test('validates writes at the API boundary and preserves records on failure', async ({ page }) => {
  const invalid = await requestApi(
    page,
    '/api/users',
    'POST',
    JSON.stringify({ name: ' ', email: 'invalid', status: 'ACTIVE' })
  );
  expect(invalid).toEqual({
    status: 400,
    body: {
      code: 'INVALID_INPUT',
      message: expect.any(String),
      errors: expect.arrayContaining([
        { name: expect.any(String) },
        { email: expect.any(String) },
        { status: expect.any(String) },
      ]),
    },
  });
  for (const body of ['{', '{}', '{"created_at":"2026-01-01"}']) {
    expect(await requestApi(page, '/api/users/1', 'PATCH', body)).toMatchObject({
      status: 400,
      body: { code: 'INVALID_INPUT' },
    });
  }
  const duplicate = await requestApi(
    page,
    '/api/users/1',
    'PATCH',
    '{"email":" BRUNO.AZEVEDO@example.com "}'
  );
  expect(duplicate).toEqual({
    status: 409,
    body: {
      code: 'EMAIL_ALREADY_EXISTS',
      message: expect.any(String),
      errors: [{ email: expect.any(String) }],
    },
  });

  const updated = await requestApi(page, '/api/users/1', 'PATCH', '{"name":" Ana Editada "}');
  expect(updated).toMatchObject({
    status: 200,
    body: { name: 'Ana Editada', email: 'ana.almeida@example.com', status: 'active' },
  });
  expect(await requestApi(page, '/api/users/1', 'DELETE')).toEqual({ status: 204, body: null });
  expect(await requestApi(page, '/api/users/1', 'DELETE')).toEqual({
    status: 404,
    body: { code: 'USER_NOT_FOUND', message: expect.any(String), errors: [] },
  });
});

test('applies the same error envelope to login', async ({ page }) => {
  expect(await requestApi(page, '/api/auth/login', 'POST', '{"email":"invalid"}')).toEqual({
    status: 400,
    body: {
      code: 'INVALID_INPUT',
      message: expect.any(String),
      errors: [{ email: expect.any(String) }, { password: expect.any(String) }],
    },
  });
  expect(
    await requestApi(
      page,
      '/api/auth/login',
      'POST',
      '{"email":"invalid@example.com","password":"wrong"}'
    )
  ).toEqual({
    status: 401,
    body: {
      code: 'INVALID_CREDENTIALS',
      message: 'E-mail ou senha incorretos.',
      errors: [],
    },
  });
});
