import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../../lib/app-error';
import { asyncHandler, parseBody, sendData } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { requireAdmin } from '../../middlewares/require-admin';
import { requireCsrf } from '../../middlewares/require-csrf';

export const settingsAdminRouter = Router();

settingsAdminRouter.use(requireAdmin);
settingsAdminRouter.use(requireCsrf);

export const EDITABLE_SETTING_KEYS = [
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

const settingsSchema = z
  .object({
    business_name: z.string().trim().max(120).optional(),
    whatsapp_number: z.string().trim().max(30).optional(),
    instagram_url: z.string().trim().max(300).optional(),
    tiktok_url: z.string().trim().max(300).optional(),
    email: z.string().trim().email().max(191).optional(),
    address: z.string().trim().max(500).optional(),
    operating_hours: z.string().trim().max(200).optional(),
    closed_note: z.string().trim().max(200).optional(),
    maps_query: z.string().trim().max(300).optional(),
    product_materials: z.string().trim().max(1000).optional(),
    product_sizes: z.string().trim().max(500).optional(),
    product_techniques: z.string().trim().max(500).optional(),
    min_order_qty: z.string().trim().regex(/^\d+$/).max(10).optional(),
    production_estimates: z.string().trim().max(3000).optional(),
    size_chart_url: z
      .string()
      .trim()
      .max(500)
      .refine(
        (value) => value === '' || /^(https?:\/\/|\/)/i.test(value),
        'URL gambar panduan ukuran tidak valid.',
      )
      .optional(),
    about_summary: z.string().trim().max(3000).optional(),
  })
  .strict();

async function readSettings(): Promise<Record<string, string>> {
  const rows = await prisma.businessSetting.findMany({
    where: { key: { in: [...EDITABLE_SETTING_KEYS] } },
  });

  return Object.fromEntries(
    EDITABLE_SETTING_KEYS.map((key) => [key, rows.find((row) => row.key === key)?.value ?? '']),
  );
}

function validateProductionEstimates(value: string): void {
  if (!value.trim()) {
    return;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(value);
  } catch {
    throw new AppError(422, 'VALIDATION_ERROR', 'production_estimates harus berupa JSON valid.');
  }

  if (!Array.isArray(parsed)) {
    throw new AppError(422, 'VALIDATION_ERROR', 'production_estimates harus berupa array.');
  }

  for (const item of parsed) {
    if (!item || typeof item !== 'object') {
      throw new AppError(422, 'VALIDATION_ERROR', 'Item estimasi produksi tidak valid.');
    }

    const category = (item as { category?: unknown }).category;
    const days = (item as { days?: unknown }).days;

    if (
      typeof category !== 'string' ||
      category.trim().length === 0 ||
      typeof days !== 'number' ||
      !Number.isInteger(days) ||
      days <= 0
    ) {
      throw new AppError(
        422,
        'VALIDATION_ERROR',
        'Setiap estimasi harus memiliki kategori dan jumlah hari (> 0).',
      );
    }
  }
}

settingsAdminRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    sendData(res, await readSettings());
  }),
);

settingsAdminRouter.patch(
  '/',
  asyncHandler(async (req, res) => {
    const data = parseBody(settingsSchema, req.body);
    const entries = Object.entries(data).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    );

    if (entries.length === 0) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Tidak ada pengaturan yang dikirim.');
    }

    if (data.production_estimates !== undefined) {
      validateProductionEstimates(data.production_estimates);
    }

    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.businessSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        }),
      ),
    );

    sendData(res, await readSettings());
  }),
);
