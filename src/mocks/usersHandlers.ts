import { http, HttpResponse } from 'msw';
import {
  type User,
  type UserListQuery,
  type UserPage,
  userInputSchema,
  userListQuerySchema,
  usersPath,
  userUpdateSchema,
} from '../features/users/contract';
import { apiError, invalidInput } from './apiErrors';
import { usersSeed } from './usersSeed';

const users = new Map(usersSeed.map((user) => [user.id, user]));
const userPath = `${usersPath}/:id`;
let nextUserId = users.size + 1;

const searchText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' });

function listUsers({
  search,
  status,
  page,
  page_size,
  order_by,
  sort_direction,
}: UserListQuery): UserPage {
  const term = searchText(search ?? '');
  const matches = Array.from(users.values()).filter(
    (user) =>
      (!status || user.status === status) &&
      (!term || searchText(user.name).includes(term) || searchText(user.email).includes(term))
  );

  const direction = sort_direction === 'asc' ? 1 : -1;
  matches.sort((first, second) => {
    const order =
      order_by === 'name'
        ? collator.compare(first.name, second.name)
        : first.created_at.localeCompare(second.created_at);
    return order * direction || Number(first.id) - Number(second.id);
  });

  const offset = (page - 1) * page_size;
  return {
    items: matches.slice(offset, offset + page_size),
    page,
    page_size,
    total: matches.length,
    order_by,
    sort_direction,
  };
}

function emailExists(email: string, exceptId?: string) {
  return Array.from(users.values()).some((user) => user.id !== exceptId && user.email === email);
}

function duplicateEmail() {
  return apiError(409, 'EMAIL_ALREADY_EXISTS', 'Já existe um usuário com esse e-mail.', [
    { email: 'O e-mail informado já está cadastrado.' },
  ]);
}

function userNotFound() {
  return apiError(404, 'USER_NOT_FOUND', 'Usuário não encontrado.');
}

export const usersHandlers = [
  http.get(usersPath, ({ request }) => {
    const params = new URL(request.url).searchParams;
    const query = Object.fromEntries(
      Array.from(new Set(params.keys()), (key) => {
        const values = params.getAll(key);
        return [key, values.length === 1 ? values[0] : values];
      })
    );
    const result = userListQuerySchema.safeParse(query);
    if (!result.success) {
      return invalidInput(result.error.issues, 'Revise os parâmetros da listagem.');
    }

    return HttpResponse.json(listUsers(result.data));
  }),

  http.post(usersPath, async ({ request }) => {
    const input = userInputSchema.safeParse(await request.json().catch(() => null));
    if (!input.success) {
      return invalidInput(input.error.issues, 'Revise os dados do usuário.');
    }
    if (emailExists(input.data.email)) {
      return duplicateEmail();
    }

    const user: User = {
      ...input.data,
      id: String(nextUserId++),
      created_at: new Date().toISOString(),
    };
    users.set(user.id, user);
    return HttpResponse.json(user, { status: 201 });
  }),

  http.patch<{ id: string }>(userPath, async ({ request, params }) => {
    const input = userUpdateSchema.safeParse(await request.json().catch(() => null));
    if (!input.success) {
      return invalidInput(input.error.issues, 'Revise os dados do usuário.');
    }
    const user = users.get(params.id);
    if (!user) {
      return userNotFound();
    }
    if (input.data.email !== undefined && emailExists(input.data.email, user.id)) {
      return duplicateEmail();
    }

    const updated = { ...user, ...input.data };
    users.set(user.id, updated);
    return HttpResponse.json(updated);
  }),

  http.delete<{ id: string }>(userPath, ({ params }) => {
    if (!users.delete(params.id)) {
      return userNotFound();
    }
    return new HttpResponse(null, { status: 204 });
  }),
];
