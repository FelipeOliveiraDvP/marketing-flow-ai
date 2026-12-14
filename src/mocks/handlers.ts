import { http, HttpResponse } from 'msw';
import { loginPath, loginSchema, type Session } from '../features/auth/contract';
import { demoCredentials } from '../features/auth/demoCredentials';
import { apiError, invalidInput } from './apiErrors';
import { usersHandlers } from './usersHandlers';

const demoSession: Session = {
  user: { id: 'demo-admin', name: 'Administrador', email: demoCredentials.email },
};

export const handlers = [
  http.post(loginPath, async ({ request }) => {
    const body: unknown = await request.json().catch(() => null);
    const input = loginSchema.safeParse(body);
    if (!input.success) {
      return invalidInput(input.error.issues, 'Revise os dados de acesso.');
    }
    if (
      input.data.email !== demoCredentials.email ||
      input.data.password !== demoCredentials.password
    ) {
      return apiError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos.');
    }
    return HttpResponse.json(demoSession);
  }),
  ...usersHandlers,
];
