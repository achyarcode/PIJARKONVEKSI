import { Prisma } from '@prisma/client';

export const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: {
    orderBy: { sortOrder: 'asc' },
    select: { id: true, imageUrl: true, altText: true, isPrimary: true, sortOrder: true },
  },
  specifications: {
    orderBy: { sortOrder: 'asc' },
    select: { label: true, value: true, sortOrder: true },
  },
} satisfies Prisma.ProductInclude;

export type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function serializeProduct(product: ProductWithRelations) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription,
    description: product.description,
    priceType: product.priceType,
    priceMin: product.priceMin,
    priceMax: product.priceMax,
    currency: product.currency,
    saleMode: product.saleMode,
    stockStatus: product.stockStatus,
    marketplaceUrl: product.marketplaceUrl,
    marketplaceName: product.marketplaceName,
    isFeatured: product.isFeatured,
    status: product.status,
    publishedAt: product.publishedAt,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    category: product.category,
    images: product.images,
    specifications: product.specifications,
  };
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
