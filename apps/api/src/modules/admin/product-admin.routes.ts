import { Router } from 'express';
import { Prisma } from '@prisma/client';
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
import { productInclude, serializeProduct, slugify } from '../products/product.shared';

export const productAdminRouter = Router();

productAdminRouter.use(requireAdmin);
productAdminRouter.use(requireCsrf);

const optionalText = (max: number) => z.string().trim().max(max).optional();

const marketplaceUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value === '' || /^https?:\/\//i.test(value),
    'URL marketplace harus diawali http:// atau https://.',
  )
  .optional();

const imageSchema = z.object({
  imageUrl: z.string().trim().url().max(500),
  altText: z.string().trim().max(255).optional(),
  isPrimary: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

const specificationSchema = z.object({
  label: z.string().trim().min(1).max(100),
  value: z.string().trim().min(1).max(255),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

const productBodySchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(180).optional(),
  categoryId: z.coerce.number().int().positive(),
  shortDescription: optionalText(280),
  description: z.string().trim().min(1).max(10000),
  priceType: z.enum(['FIXED', 'STARTING_FROM', 'RANGE', 'CONTACT_FOR_PRICE']).optional(),
  priceMin: z.coerce.number().int().min(0).optional(),
  priceMax: z.coerce.number().int().min(0).optional(),
  saleMode: z.enum(['CUSTOM_ORDER', 'READY_STOCK']).optional(),
  stockStatus: z.enum(['AVAILABLE', 'OUT_OF_STOCK']).optional(),
  marketplaceUrl: marketplaceUrlSchema,
  marketplaceName: optionalText(60),
  isFeatured: z.boolean().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  specifications: z.array(specificationSchema).max(30).optional(),
  images: z.array(imageSchema).max(10).optional(),
});

const updateSchema = productBodySchema.partial();

const listQuerySchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
  saleMode: z.enum(['CUSTOM_ORDER', 'READY_STOCK']).optional(),
  category: z.string().trim().min(1).max(140).optional(),
  search: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

type ProductRuleInput = {
  saleMode: 'CUSTOM_ORDER' | 'READY_STOCK';
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  marketplaceUrl?: string | null;
  priceType: 'FIXED' | 'STARTING_FROM' | 'RANGE' | 'CONTACT_FOR_PRICE';
  priceMin?: number | null;
  priceMax?: number | null;
};

function emptyToNull(value: string | undefined): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseId(value: unknown): number {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'ID produk tidak valid.');
  }

  return id;
}

function assertProductRules(input: ProductRuleInput): void {
  if (input.saleMode === 'READY_STOCK' && input.status === 'PUBLISHED' && !input.marketplaceUrl) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      'Produk ready stock yang dipublikasikan wajib memiliki URL marketplace.',
    );
  }

  if (
    input.priceType !== 'CONTACT_FOR_PRICE' &&
    (input.priceMin === undefined || input.priceMin === null)
  ) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      'Harga minimum wajib diisi untuk tipe harga ini.',
    );
  }

  if (
    input.priceMin !== undefined &&
    input.priceMin !== null &&
    input.priceMax !== undefined &&
    input.priceMax !== null &&
    input.priceMax < input.priceMin
  ) {
    throw new AppError(
      422,
      'VALIDATION_ERROR',
      'Harga maksimum tidak boleh lebih kecil dari harga minimum.',
    );
  }
}

async function ensureCategoryExists(categoryId: number): Promise<void> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!category) {
    throw new AppError(422, 'VALIDATION_ERROR', 'Kategori tidak ditemukan.');
  }
}

async function ensureSlugAvailable(slug: string, excludeId?: number): Promise<void> {
  const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });

  if (existing && existing.id !== excludeId) {
    throw new AppError(409, 'CONFLICT', 'Slug sudah digunakan.');
  }
}

productAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status, saleMode, category, search, page, limit } = parseQuery(
      listQuerySchema,
      req.query,
    );

    const where: Prisma.ProductWhereInput = {
      ...(status ? { status } : {}),
      ...(saleMode ? { saleMode } : {}),
      ...(category ? { category: { slug: category } } : {}),
      ...(search
        ? { OR: [{ name: { contains: search } }, { slug: { contains: search } }] }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: productInclude,
      }),
      prisma.product.count({ where }),
    ]);

    sendData(res, items.map(serializeProduct), buildPagination(page, limit, total));
  }),
);

productAdminRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const product = await prisma.product.findUnique({ where: { id }, include: productInclude });

    if (!product) {
      throw new AppError(404, 'NOT_FOUND', 'Produk tidak ditemukan.');
    }

    sendData(res, serializeProduct(product));
  }),
);

productAdminRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = parseBody(productBodySchema, req.body);
    const slug = slugify(data.slug ?? data.name);

    if (!slug) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Slug produk tidak valid.');
    }

    await ensureCategoryExists(data.categoryId);
    await ensureSlugAvailable(slug);

    const saleMode = data.saleMode ?? 'CUSTOM_ORDER';
    const status = data.status ?? 'DRAFT';
    const priceType = data.priceType ?? 'CONTACT_FOR_PRICE';
    const marketplaceUrl = emptyToNull(data.marketplaceUrl) ?? null;

    assertProductRules({
      saleMode,
      status,
      marketplaceUrl,
      priceType,
      priceMin: data.priceMin ?? null,
      priceMax: data.priceMax ?? null,
    });

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        categoryId: data.categoryId,
        shortDescription: emptyToNull(data.shortDescription) ?? null,
        description: data.description,
        priceType,
        priceMin: data.priceMin ?? null,
        priceMax: data.priceMax ?? null,
        saleMode,
        stockStatus: data.stockStatus ?? 'AVAILABLE',
        marketplaceUrl,
        marketplaceName: emptyToNull(data.marketplaceName) ?? null,
        isFeatured: data.isFeatured ?? false,
        status,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        specifications: {
          create: (data.specifications ?? []).map((specification, index) => ({
            label: specification.label,
            value: specification.value,
            sortOrder: specification.sortOrder ?? index,
          })),
        },
        images: {
          create: (data.images ?? []).map((image, index) => ({
            imageUrl: image.imageUrl,
            altText: image.altText ?? null,
            isPrimary: image.isPrimary ?? index === 0,
            sortOrder: image.sortOrder ?? index,
          })),
        },
      },
      include: productInclude,
    });

    res.status(201);
    sendData(res, serializeProduct(product));
  }),
);

productAdminRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await prisma.product.findUnique({ where: { id } });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Produk tidak ditemukan.');
    }

    const data = parseBody(updateSchema, req.body);
    const slug = data.slug !== undefined ? slugify(data.slug) : existing.slug;

    if (!slug) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Slug produk tidak valid.');
    }

    if (data.slug !== undefined) {
      await ensureSlugAvailable(slug, id);
    }

    if (data.categoryId !== undefined) {
      await ensureCategoryExists(data.categoryId);
    }

    const saleMode = data.saleMode ?? existing.saleMode;
    const status = data.status ?? existing.status;
    const priceType = data.priceType ?? existing.priceType;
    const marketplaceUrl =
      data.marketplaceUrl !== undefined
        ? (emptyToNull(data.marketplaceUrl) ?? null)
        : existing.marketplaceUrl;
    const priceMin = data.priceMin !== undefined ? data.priceMin : existing.priceMin;
    const priceMax = data.priceMax !== undefined ? data.priceMax : existing.priceMax;

    assertProductRules({ saleMode, status, marketplaceUrl, priceType, priceMin, priceMax });

    const updateData: Prisma.ProductUpdateInput = {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.slug !== undefined ? { slug } : {}),
      ...(data.categoryId !== undefined ? { category: { connect: { id: data.categoryId } } } : {}),
      ...(data.shortDescription !== undefined
        ? { shortDescription: emptyToNull(data.shortDescription) }
        : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.priceType !== undefined ? { priceType: data.priceType } : {}),
      ...(data.priceMin !== undefined ? { priceMin: data.priceMin } : {}),
      ...(data.priceMax !== undefined ? { priceMax: data.priceMax } : {}),
      ...(data.saleMode !== undefined ? { saleMode: data.saleMode } : {}),
      ...(data.stockStatus !== undefined ? { stockStatus: data.stockStatus } : {}),
      ...(data.marketplaceUrl !== undefined
        ? { marketplaceUrl: emptyToNull(data.marketplaceUrl) }
        : {}),
      ...(data.marketplaceName !== undefined
        ? { marketplaceName: emptyToNull(data.marketplaceName) }
        : {}),
      ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.status === 'PUBLISHED' && !existing.publishedAt ? { publishedAt: new Date() } : {}),
    };

    const product = await prisma.$transaction(async (transaction) => {
      if (data.specifications !== undefined) {
        await transaction.productSpecification.deleteMany({ where: { productId: id } });
        if (data.specifications.length > 0) {
          await transaction.productSpecification.createMany({
            data: data.specifications.map((specification, index) => ({
              productId: id,
              label: specification.label,
              value: specification.value,
              sortOrder: specification.sortOrder ?? index,
            })),
          });
        }
      }

      if (data.images !== undefined) {
        await transaction.productImage.deleteMany({ where: { productId: id } });
        if (data.images.length > 0) {
          await transaction.productImage.createMany({
            data: data.images.map((image, index) => ({
              productId: id,
              imageUrl: image.imageUrl,
              altText: image.altText ?? null,
              isPrimary: image.isPrimary ?? index === 0,
              sortOrder: image.sortOrder ?? index,
            })),
          });
        }
      }

      return transaction.product.update({
        where: { id },
        data: updateData,
        include: productInclude,
      });
    });

    sendData(res, serializeProduct(product));
  }),
);

productAdminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Produk tidak ditemukan.');
    }

    await prisma.product.update({ where: { id }, data: { status: 'ARCHIVED' } });
    res.status(204).end();
  }),
);
