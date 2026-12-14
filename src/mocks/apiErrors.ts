import { HttpResponse } from 'msw';
import type { z } from 'zod';
import type { ApiErrorBody } from '../api/contract';

export function apiError(
  status: number,
  code: string,
  message: string,
  errors: ApiErrorBody['errors'] = []
) {
  return HttpResponse.json({ message, code, errors } satisfies ApiErrorBody, { status });
}

export function invalidInput(issues: ReadonlyArray<z.core.$ZodIssue>, fallbackMessage: string) {
  const fields = new Map<string, string>();
  for (const { path, message } of issues) {
    const field = path.reduce<string>(
      (fieldPath, part) =>
        typeof part === 'number'
          ? `${fieldPath}[${part}]`
          : [fieldPath, String(part)].filter(Boolean).join('.'),
      ''
    );

    if (field && !fields.has(field)) {
      fields.set(field, message);
    }
  }

  const message = issues.find((issue) => issue.path.length === 0)?.message ?? fallbackMessage;
  return apiError(
    400,
    'INVALID_INPUT',
    message,
    Array.from(fields, ([field, issue]) => ({ [field]: issue }))
  );
}
