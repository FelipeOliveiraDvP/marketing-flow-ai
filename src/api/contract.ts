import { z } from 'zod';

export const defaultPageSize = 30;
export const maxPageSize = 100;

export const pageSchema = z.int().positive('Informe um número de página maior que zero.');
export const pageSizeSchema = z
  .int()
  .min(1, 'Informe ao menos um item por página.')
  .max(maxPageSize, `Informe até ${maxPageSize} itens por página.`);
export const sortDirectionSchema = z.enum(['asc', 'desc'], {
  error: 'Informe uma direção de ordenação válida.',
});

export function paginatedResponseSchema<Item extends z.ZodType, OrderBy extends z.ZodType<string>>(
  item: Item,
  orderBy: OrderBy
) {
  return z.object({
    items: z.array(item),
    page: pageSchema,
    page_size: pageSizeSchema,
    total: z.int().nonnegative(),
    order_by: orderBy,
    sort_direction: sortDirectionSchema,
  });
}

export const apiErrorSchema = z.object({
  message: z.string().min(1),
  code: z.string().regex(/^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/),
  errors: z.array(
    z
      .record(z.string().min(1), z.string().min(1))
      .refine((entry) => Object.keys(entry).length === 1)
  ),
});

export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
