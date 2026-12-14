import { apiErrorSchema, type ApiErrorBody } from './contract';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: ApiErrorBody
  ) {
    super(body.message);
    this.name = 'ApiError';
  }
}

export async function assertApiSuccess(response: Response) {
  if (response.ok) {
    return;
  }

  const result = apiErrorSchema.safeParse(await response.json().catch(() => undefined));
  if (result.success) {
    throw new ApiError(response.status, result.data);
  }

  throw new Error(`Unexpected API error response (${response.status})`);
}
