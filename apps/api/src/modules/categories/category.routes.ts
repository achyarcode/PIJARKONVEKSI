import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { asyncHandler, sendData } from '../../lib/http';

export const categoryRouter = Router();

categoryRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        sortOrder: true,
      },
    });

    sendData(res, categories);
  }),
);
