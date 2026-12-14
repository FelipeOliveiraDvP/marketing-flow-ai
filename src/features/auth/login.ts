import { assertApiSuccess } from '../../api/response';
import { type LoginInput, loginPath, sessionSchema } from './contract';

export async function login(input: LoginInput) {
  const response = await fetch(loginPath, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  await assertApiSuccess(response);
  const data: unknown = await response.json();
  return sessionSchema.parse(data);
}
