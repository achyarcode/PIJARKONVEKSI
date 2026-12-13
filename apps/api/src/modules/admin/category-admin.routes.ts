import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../../lib/app-error';
import { asyncHandler, parseBody, sendData } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../middlewares/require-admin';
import { requireCsrf } from '../../middlewares/require-csrf';
import { slugify } from '../products/product.shared';

export const categoryAdminRouter = Router();

categoryAdminRouter.use(requireAdmin);
categoryAdminRouter.use(requireCsrf);

const categoryBodySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140).optional(),
  description: z.string().trim().max(2000).optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

const updateSchema = categoryBodySchema.partial();

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  sortOrder: true,
  _count: { select: { products: true } },
} as const;

function parseId(value: unknown): number {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'ID kategori tidak valid.');
  }

  return id;
}

async function ensureSlugAvailable(slug: string, excludeId?: number): Promise<void> {
  const existing = await prisma.category.findUnique({ where: { slug }, select: { id: true } });

  if (existing && existing.id !== excludeId) {
    throw new AppError(409, 'CONFLICT', 'Slug kategori sudah digunakan.');
  }
}

categoryAdminRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: categorySelect,
    });

    sendData(res, categories);
  }),
);

categoryAdminRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = parseBody(categoryBodySchema, req.body);
    const slug = slugify(data.slug ?? data.name);

    if (!slug) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Slug kategori tidak valid.');
    }

    await ensureSlugAvailable(slug);

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description?.trim() ? data.description.trim() : null,
        sortOrder: data.sortOrder ?? 0,
      },
      select: categorySelect,
    });

    res.status(201);
    sendData(res, category);
  }),
);

categoryAdminRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await prisma.category.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Kategori tidak ditemukan.');
    }

    const data = parseBody(updateSchema, req.body);
    const slug = data.slug !== undefined ? slugify(data.slug) : undefined;

    if (data.slug !== undefined && !slug) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Slug kategori tidak valid.');
    }

    if (slug !== undefined) {
      await ensureSlugAvailable(slug, id);
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(slug !== undefined ? { slug } : {}),
        ...(data.description !== undefined
          ? { description: data.description.trim() ? data.description.trim() : null }
          : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
      select: categorySelect,
    });

    sendData(res, category);
  }),
);

categoryAdminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await prisma.category.findUnique({
      where: { id },
      select: { id: true, _count: { select: { products: true } } },
    });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Kategori tidak ditemukan.');
    }

    if (existing._count.products > 0) {
      throw new AppError(
        409,
        'CONFLICT',
        'Kategori masih digunakan produk. Pindahkan atau hapus produk terlebih dahulu.',
      );
    }

    await prisma.category.delete({ where: { id } });
    res.status(204).end();
  }),
);
