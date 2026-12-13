import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler, buildPagination, parseQuery, sendData } from '../../lib/http';

export const galleryRouter = Router();

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

galleryRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit } = parseQuery(listQuerySchema, req.query);

    const where = { status: 'PUBLISHED' as const };

    const [items, total] = await Promise.all([
      prisma.galleryItem.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          clientName: true,
          description: true,
          imageUrl: true,
          altText: true,
          sortOrder: true,
          product: {
            select: {
              slug: true,
              name: true,
              category: { select: { name: true } },
            },
          },
        },
      }),
      prisma.galleryItem.count({ where }),
    ]);

    sendData(res, items, buildPagination(page, limit, total));
  }),
);
