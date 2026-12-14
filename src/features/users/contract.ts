import { z } from 'zod';
import {
  defaultPageSize,
  pageSchema,
  pageSizeSchema,
  paginatedResponseSchema,
  sortDirectionSchema,
} from '../../api/contract';

export const usersPath = '/api/users';

const userStatusSchema = z.enum(['active', 'inactive'], {
  error: 'Selecione uma situação válida.',
});
const userOrderBySchema = z.enum(['created_at', 'name'], {
  error: 'Selecione um campo de ordenação válido.',
});

export const userInputSchema = z.strictObject(
  {
    name: z
      .string({ error: 'Informe o nome.' })
      .trim()
      .min(2, 'Informe um nome com pelo menos 2 caracteres.')
      .max(100, 'Informe um nome com até 100 caracteres.'),
    email: z
      .string({ error: 'Informe o e-mail.' })
      .trim()
      .toLowerCase()
      .max(254, 'Informe um e-mail com até 254 caracteres.')
      .pipe(z.email({ error: 'Informe um e-mail válido.' })),
    status: userStatusSchema,
  },
  {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? 'Envie somente os campos de usuário aceitos pela API.'
        : 'Envie um objeto JSON válido.',
  }
);

export const userUpdateSchema = userInputSchema
  .partial()
  .refine((input) => Object.keys(input).length > 0, 'Informe pelo menos um campo para editar.');

export const userSchema = userInputSchema.extend({
  id: z.string().min(1),
  created_at: z.iso.datetime(),
});

const positiveIntegerParam = z
  .string({ error: 'Informe um único número inteiro positivo.' })
  .regex(/^\d+$/, 'Informe um número inteiro positivo.')
  .transform(Number)
  .pipe(z.int({ error: 'Informe um número inteiro dentro do limite permitido.' }));

export const userListQuerySchema = z.strictObject(
  {
    search: z
      .string({ error: 'Informe um único termo de busca.' })
      .trim()
      .max(100, 'Busque por até 100 caracteres.')
      .optional(),
    status: userStatusSchema.optional(),
    page: positiveIntegerParam.pipe(pageSchema).default(1),
    page_size: positiveIntegerParam.pipe(pageSizeSchema).default(defaultPageSize),
    order_by: userOrderBySchema.default('created_at'),
    sort_direction: sortDirectionSchema.default('asc'),
  },
  { error: 'Use apenas parâmetros de consulta aceitos pela API.' }
);

export const userPageSchema = paginatedResponseSchema(userSchema, userOrderBySchema);

export type User = z.infer<typeof userSchema>;
export type UserInput = z.input<typeof userInputSchema>;
export type UserUpdate = z.input<typeof userUpdateSchema>;
export type UserListQuery = z.output<typeof userListQuerySchema>;
export type UserPage = z.infer<typeof userPageSchema>;
