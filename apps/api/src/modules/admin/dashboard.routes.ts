import { Router } from 'express';
import { asyncHandler, sendData } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../middlewares/require-admin';

export const dashboardRouter = Router();

dashboardRouter.use(requireAdmin);

dashboardRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [products, published, readyStock, custom, categories, gallery, contents, settings] =
      await Promise.all([
        prisma.product.count(),
        prisma.product.count({ where: { status: 'PUBLISHED' } }),
        prisma.product.count({ where: { saleMode: 'READY_STOCK' } }),
        prisma.product.count({ where: { saleMode: 'CUSTOM_ORDER' } }),
        prisma.category.count(),
        prisma.galleryItem.count(),
        prisma.pageContent.count(),
        prisma.businessSetting.count(),
      ]);

    sendData(res, {
      products,
      published,
      readyStock,
      custom,
      categories,
      gallery,
      contents,
      settings,
    });
  }),
);
