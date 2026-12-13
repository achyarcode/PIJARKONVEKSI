import type { RequestHandler } from 'express';
import { AppError } from '../lib/app-error';
import { safeCompare } from '../lib/csrf';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const requireCsrf: RequestHandler = (req, _res, next) => {
  if (!MUTATING_METHODS.has(req.method)) {
    next();
    return;
  }

  const sessionToken = req.session.csrfToken;
  const headerToken = req.header('x-csrf-token');

  if (!sessionToken || !headerToken || !safeCompare(sessionToken, headerToken)) {
    next(new AppError(403, 'CSRF_INVALID', 'Token CSRF tidak valid. Muat ulang halaman.'));
    return;
  }

  next();
};
