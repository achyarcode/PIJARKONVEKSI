import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../../lib/app-error';
import {
  asyncHandler,
  buildPagination,
  parseBody,
  parseQuery,
  sendData,
} from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../middlewares/require-admin';
import { requireCsrf } from '../../middlewares/require-csrf';

export const galleryAdminRouter = Router();

galleryAdminRouter.use(requireAdmin);
galleryAdminRouter.use(requireCsrf);

const galleryBodySchema = z.object({
  title: z.string().trim().max(150).optional(),
  clientName: z.string().trim().max(150).optional(),
  description: z.string().trim().max(2000).optional(),
  imageUrl: z.string().trim().url().max(500),
  altText: z.string().trim().min(1).max(255),
  productId: z.coerce.number().int().positive().nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
});

const updateSchema = galleryBodySchema.partial();

const gallerySelect = {
  id: true,
  title: true,
  clientName: true,
  description: true,
  imageUrl: true,
  altText: true,
  productId: true,
  sortOrder: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  product: {
    select: { id: true, name: true, slug: true, category: { select: { name: true } } },
  },
} as const;

const listQuerySchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

function parseId(value: unknown): number {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'ID galeri tidak valid.');
  }

  return id;
}

async function ensureProductExists(productId: number): Promise<void> {
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });

  if (!product) {
    throw new AppError(422, 'VALIDATION_ERROR', 'Produk terkait tidak ditemukan.');
  }
}

galleryAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, page, limit } = parseQuery(listQuerySchema, req.query);
    const where = status ? { status } : {};

    const [items, total] = await Promise.all([
      prisma.galleryItem.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        select: gallerySelect,
      }),
      prisma.galleryItem.count({ where }),
    ]);

    sendData(res, items, buildPagination(page, limit, total));
  }),
);

galleryAdminRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const item = await prisma.galleryItem.findUnique({ where: { id }, select: gallerySelect });

    if (!item) {
      throw new AppError(404, 'NOT_FOUND', 'Item galeri tidak ditemukan.');
    }

    sendData(res, item);
  }),
);

galleryAdminRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = parseBody(galleryBodySchema, req.body);

    if (data.productId) {
      await ensureProductExists(data.productId);
    }

    const item = await prisma.galleryItem.create({
      data: {
        title: data.title?.trim() ? data.title.trim() : null,
        clientName: data.clientName?.trim() ? data.clientName.trim() : null,
        description: data.description?.trim() ? data.description.trim() : null,
        imageUrl: data.imageUrl,
        altText: data.altText,
        productId: data.productId ?? null,
        sortOrder: data.sortOrder ?? 0,
        status: data.status ?? 'DRAFT',
      },
      select: gallerySelect,
    });

    res.status(201);
    sendData(res, item);
  }),
);

galleryAdminRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await prisma.galleryItem.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Item galeri tidak ditemukan.');
    }

    const data = parseBody(updateSchema, req.body);

    if (data.productId !== undefined && data.productId !== null) {
      await ensureProductExists(data.productId);
    }

    const item = await prisma.galleryItem.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title.trim() ? data.title.trim() : null } : {}),
        ...(data.clientName !== undefined
          ? { clientName: data.clientName.trim() ? data.clientName.trim() : null }
          : {}),
        ...(data.description !== undefined
          ? { description: data.description.trim() ? data.description.trim() : null }
          : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
        ...(data.altText !== undefined ? { altText: data.altText } : {}),
        ...(data.productId !== undefined ? { productId: data.productId } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
      },
      select: gallerySelect,
    });

    sendData(res, item);
  }),
);

galleryAdminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await prisma.galleryItem.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Item galeri tidak ditemukan.');
    }

    await prisma.galleryItem.delete({ where: { id } });
    res.status(204).end();
  }),
);
