import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from '../lib/app-error';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    if (err.statusCode >= 500 && env.NODE_ENV !== 'production') {
      console.error(err);
    }

    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Data tidak ditemukan.', details: [] },
      });
      return;
    }

    if (err.code === 'P2002') {
      res.status(409).json({
        error: { code: 'CONFLICT', message: 'Data sudah ada.', details: [] },
      });
      return;
    }
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    if (env.NODE_ENV !== 'production') {
      console.error(err);
    }

    res.status(503).json({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Database belum tersedia.',
        details: [],
      },
    });
    return;
  }

  const statusCode = (err as { statusCode?: unknown }).statusCode;
  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    res.status(statusCode).json({
      error: {
        code: 'BAD_REQUEST',
        message: 'Permintaan tidak valid.',
        details: [],
      },
    });
    return;
  }

  const message =
    env.NODE_ENV === 'production'
      ? 'Terjadi kesalahan pada server.'
      : err instanceof Error
        ? err.message
        : 'Terjadi kesalahan pada server.';

  if (env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message,
      details: [],
    },
  });
};
