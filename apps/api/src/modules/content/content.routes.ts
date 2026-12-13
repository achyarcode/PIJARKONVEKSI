import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler, parseQuery, sendData } from '../../lib/http';

export const contentRouter = Router();

const pageParamSchema = z.object({
  pageKey: z.string().trim().min(1).max(100),
});

contentRouter.get(
  '/:pageKey',
  asyncHandler(async (req, res) => {
    const { pageKey } = parseQuery(pageParamSchema, req.params);

    const sections = await prisma.pageContent.findMany({
      where: { pageKey, isVisible: true },
      orderBy: [{ sortOrder: 'asc' }, { sectionKey: 'asc' }],
      select: { sectionKey: true, contentJson: true, sortOrder: true },
    });

    sendData(res, sections);
  }),
);
