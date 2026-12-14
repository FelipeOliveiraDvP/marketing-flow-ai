import { z } from 'zod';

export const loginPath = '/api/auth/login';

export const loginSchema = z.strictObject(
  {
    email: z.email({ error: 'Informe um e-mail válido.' }),
    password: z.string({ error: 'Informe a senha.' }).min(1, { error: 'Informe a senha.' }),
  },
  {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? 'Envie somente o e-mail e a senha.'
        : 'Envie um objeto JSON válido.',
  }
);

export const sessionSchema = z.object({
  user: z.object({ id: z.string(), name: z.string(), email: z.email() }),
});

export type LoginInput = z.input<typeof loginSchema>;
export type Session = z.infer<typeof sessionSchema>;
