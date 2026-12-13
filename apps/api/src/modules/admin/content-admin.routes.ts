import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../../lib/app-error';
import { asyncHandler, parseBody, parseQuery, sendData } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../middlewares/require-admin';
import { requireCsrf } from '../../middlewares/require-csrf';

export const contentAdminRouter = Router();

contentAdminRouter.use(requireAdmin);
contentAdminRouter.use(requireCsrf);

const MAX_CONTENT_BYTES = 50_000;
const URL_KEY_PATTERN = /(url|href)$/i;
const SAFE_URL_PATTERN = /^(https?:\/\/|\/|mailto:|tel:)/i;

const createSchema = z.object({
  pageKey: z.string().trim().min(1).max(100),
  sectionKey: z.string().trim().min(1).max(100),
  contentJson: z.unknown().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isVisible: z.boolean().optional(),
});

const updateSchema = z.object({
  contentJson: z.unknown().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  isVisible: z.boolean().optional(),
});

const listQuerySchema = z.object({
  pageKey: z.string().trim().min(1).max(100).optional(),
});

function parseId(value: unknown): number {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'ID konten tidak valid.');
  }

  return id;
}

function assertSafeContent(value: unknown): void {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'contentJson harus berupa objek JSON.');
  }

  const serialized = JSON.stringify(value);

  if (serialized.length > MAX_CONTENT_BYTES) {
    throw new AppError(422, 'VALIDATION_ERROR', 'Konten terlalu besar.');
  }

  const stack: unknown[] = [value];

  while (stack.length > 0) {
    const current = stack.pop();

    if (typeof current === 'string') {
      const lower = current.toLowerCase();
      if (lower.includes('<script') || lower.includes('javascript:')) {
        throw new AppError(422, 'VALIDATION_ERROR', 'Konten mengandung teks yang tidak diizinkan.');
      }
      continue;
    }

    if (Array.isArray(current)) {
      stack.push(...current);
      continue;
    }

    if (current && typeof current === 'object') {
      for (const [key, child] of Object.entries(current)) {
        if (typeof child === 'string' && URL_KEY_PATTERN.test(key) && !SAFE_URL_PATTERN.test(child)) {
          throw new AppError(
            422,
            'VALIDATION_ERROR',
            `URL tidak valid pada field "${key}". Gunakan http/https atau path internal.`,
          );
        }
        stack.push(child);
      }
    }
  }
}

contentAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { pageKey } = parseQuery(listQuerySchema, req.query);

    const sections = await prisma.pageContent.findMany({
      where: pageKey ? { pageKey } : {},
      orderBy: [{ pageKey: 'asc' }, { sortOrder: 'asc' }, { sectionKey: 'asc' }],
    });

    sendData(res, sections);
  }),
);

contentAdminRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const section = await prisma.pageContent.findUnique({ where: { id } });

    if (!section) {
      throw new AppError(404, 'NOT_FOUND', 'Konten tidak ditemukan.');
    }

    sendData(res, section);
  }),
);

contentAdminRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = parseBody(createSchema, req.body);
    const contentJson = data.contentJson ?? {};

    assertSafeContent(contentJson);

    const existing = await prisma.pageContent.findUnique({
      where: {
        pageKey_sectionKey: { pageKey: data.pageKey, sectionKey: data.sectionKey },
      },
      select: { id: true },
    });

    if (existing) {
      throw new AppError(409, 'CONFLICT', 'Section untuk halaman ini sudah ada.');
    }

    const section = await prisma.pageContent.create({
      data: {
        pageKey: data.pageKey,
        sectionKey: data.sectionKey,
        contentJson: contentJson as Prisma.InputJsonValue,
        sortOrder: data.sortOrder ?? 0,
        isVisible: data.isVisible ?? true,
      },
    });

    res.status(201);
    sendData(res, section);
  }),
);

contentAdminRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await prisma.pageContent.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Konten tidak ditemukan.');
    }

    const data = parseBody(updateSchema, req.body);

    if (data.contentJson !== undefined) {
      assertSafeContent(data.contentJson);
    }

    const section = await prisma.pageContent.update({
      where: { id },
      data: {
        ...(data.contentJson !== undefined
          ? { contentJson: data.contentJson as Prisma.InputJsonValue }
          : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        ...(data.isVisible !== undefined ? { isVisible: data.isVisible } : {}),
      },
    });

    sendData(res, section);
  }),
);

contentAdminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await prisma.pageContent.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Konten tidak ditemukan.');
    }

    await prisma.pageContent.delete({ where: { id } });
    res.status(204).end();
  }),
);
