import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError } from './app-error';

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

export function parseQuery<T>(schema: ZodType<T>, query: unknown): T {
  const result = schema.safeParse(query);

  if (!result.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Parameter permintaan tidak valid.', result.error.issues);
  }

  return result.data;
}

export function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);

  if (!result.success) {
    throw new AppError(422, 'VALIDATION_ERROR', 'Data tidak valid.', result.error.issues);
  }

  return result.data;
}

export function sendData(res: Response, data: unknown, pagination?: Pagination): void {
  res.json(pagination ? { data, pagination } : { data });
}

export function buildPagination(page: number, limit: number, total: number): Pagination {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
