import { assertApiSuccess } from '../../api/response';
import {
  type UserInput,
  type UserListQuery,
  type UserUpdate,
  userPageSchema,
  userSchema,
  usersPath,
} from './contract';

export async function listUsers(query: UserListQuery, signal: AbortSignal) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }

  const response = await fetch(`${usersPath}?${params}`, { signal });
  await assertApiSuccess(response);
  return userPageSchema.parse(await response.json());
}

function userPath(id: string) {
  return `${usersPath}/${encodeURIComponent(id)}`;
}

async function writeUser(path: string, method: 'POST' | 'PATCH', input: UserUpdate) {
  const response = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  await assertApiSuccess(response);
  return userSchema.parse(await response.json());
}

export function createUser(input: UserInput) {
  return writeUser(usersPath, 'POST', input);
}

export function updateUser(id: string, input: UserUpdate) {
  return writeUser(userPath(id), 'PATCH', input);
}

export async function deleteUser(id: string) {
  const response = await fetch(userPath(id), { method: 'DELETE' });
  await assertApiSuccess(response);
}
