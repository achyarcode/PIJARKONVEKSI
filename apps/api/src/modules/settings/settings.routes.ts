import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { asyncHandler, sendData } from '../../lib/http';

export const settingsRouter = Router();

export const PUBLIC_SETTING_KEYS = [
  'business_name',
  'whatsapp_number',
  'instagram_url',
  'tiktok_url',
  'email',
  'address',
  'operating_hours',
  'closed_note',
  'maps_query',
  'product_materials',
  'product_sizes',
  'product_techniques',
  'min_order_qty',
  'production_estimates',
  'size_chart_url',
  'about_summary',
] as const;

settingsRouter.get(
  '/public',
  asyncHandler(async (_req, res) => {
    const rows = await prisma.businessSetting.findMany({
      where: { key: { in: [...PUBLIC_SETTING_KEYS] } },
    });

    const data = Object.fromEntries(
      PUBLIC_SETTING_KEYS.map((key) => [
        key,
        rows.find((row) => row.key === key)?.value ?? null,
      ]),
    );

    sendData(res, data);
  }),
);
