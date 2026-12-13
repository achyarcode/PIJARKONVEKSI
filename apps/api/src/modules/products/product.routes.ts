import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../lib/app-error';
import { asyncHandler, buildPagination, parseQuery, sendData } from '../../lib/http';
import { productInclude, serializeProduct } from './product.shared';

export const productRouter = Router();

const listQuerySchema = z.object({
  category: z.string().trim().min(1).max(140).optional(),
  saleMode: z.enum(['CUSTOM_ORDER', 'READY_STOCK']).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

productRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category, saleMode, search, page, limit } = parseQuery(listQuerySchema, req.query);

    const where: Prisma.ProductWhereInput = {
      status: 'PUBLISHED',
      ...(category ? { category: { slug: category } } : {}),
      ...(saleMode ? { saleMode } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { shortDescription: { contains: search } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        include: productInclude,
      }),
      prisma.product.count({ where }),
    ]);

    sendData(res, items.map(serializeProduct), buildPagination(page, limit, total));
  }),
);

productRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const slug = typeof req.params.slug === 'string' ? req.params.slug : '';

    if (!slug) {
      throw new AppError(404, 'NOT_FOUND', 'Produk tidak ditemukan.');
    }

    const product = await prisma.product.findFirst({
      where: { slug, status: 'PUBLISHED' },
      include: productInclude,
    });

    if (!product) {
      throw new AppError(404, 'NOT_FOUND', 'Produk tidak ditemukan.');
    }

    sendData(res, serializeProduct(product));
  }),
);
