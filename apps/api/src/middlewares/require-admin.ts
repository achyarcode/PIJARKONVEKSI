import type { RequestHandler } from 'express';
import { AppError } from '../lib/app-error';
import { prisma } from '../lib/prisma';

export const requireAdmin: RequestHandler = (req, _res, next) => {
  const adminId = req.session.adminId;

  if (!adminId) {
    next(new AppError(401, 'UNAUTHORIZED', 'Silakan login terlebih dahulu.'));
    return;
  }

  prisma.admin
    .findFirst({ where: { id: adminId, isActive: true }, select: { id: true } })
    .then((admin) => {
      if (!admin) {
        req.session.destroy(() => undefined);
        next(new AppError(401, 'UNAUTHORIZED', 'Sesi tidak valid.'));
        return;
      }

      next();
    })
    .catch(next);
};
