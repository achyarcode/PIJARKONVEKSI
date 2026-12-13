import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const mocks = vi.hoisted(() => ({
  productFindMany: vi.fn(),
  productCount: vi.fn(),
  productFindFirst: vi.fn(),
  categoryFindMany: vi.fn(),
  galleryFindMany: vi.fn(),
  galleryCount: vi.fn(),
  settingFindMany: vi.fn(),
  pageContentFindMany: vi.fn(),
  adminFindUnique: vi.fn(),
  adminFindFirst: vi.fn(),
}));

vi.mock('./lib/prisma', () => ({
  prisma: {
    product: {
      findMany: mocks.productFindMany,
      count: mocks.productCount,
      findFirst: mocks.productFindFirst,
    },
    category: { findMany: mocks.categoryFindMany },
    galleryItem: { findMany: mocks.galleryFindMany, count: mocks.galleryCount },
    businessSetting: { findMany: mocks.settingFindMany },
    pageContent: { findMany: mocks.pageContentFindMany },
    admin: { findUnique: mocks.adminFindUnique, findFirst: mocks.adminFindFirst },
    session: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
      deleteMany: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}));

import { app } from './app';

beforeEach(() => {
  vi.clearAllMocks();
});

const sampleProduct = {
  id: 1,
  name: 'Kaos Komunitas Custom',
  slug: 'kaos-komunitas',
  shortDescription: 'Kaos komunitas',
  description: 'Deskripsi',
  priceType: 'CONTACT_FOR_PRICE',
  priceMin: null,
  priceMax: null,
  currency: 'IDR',
  saleMode: 'CUSTOM_ORDER',
  stockStatus: 'AVAILABLE',
  marketplaceUrl: null,
  marketplaceName: null,
  isFeatured: false,
  publishedAt: new Date('2026-12-06T00:00:00.000Z'),
  category: { id: 2, name: 'Kaos', slug: 'kaos' },
  images: [],
  specifications: [{ label: 'Estimasi produksi', value: '5 hari kerja', sortOrder: 0 }],
};

describe('GET /api/products', () => {
  it('mengembalikan daftar dan pagination', async () => {
    mocks.productFindMany.mockResolvedValue([sampleProduct]);
    mocks.productCount.mockResolvedValue(1);

    const res = await request(app).get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].slug).toBe('kaos-komunitas');
    expect(res.body.pagination).toMatchObject({ page: 1, limit: 12, total: 1, totalPages: 1 });
    expect(mocks.productFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { status: 'PUBLISHED' } }),
    );
  });

  it('menolak limit di atas batas', async () => {
    const res = await request(app).get('/api/products?limit=999');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('memfilter produk berdasarkan saleMode', async () => {
    mocks.productFindMany.mockResolvedValue([]);
    mocks.productCount.mockResolvedValue(0);

    const res = await request(app).get('/api/products?saleMode=READY_STOCK');

    expect(res.status).toBe(200);
    expect(mocks.productFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ saleMode: 'READY_STOCK' }),
      }),
    );
  });
});

describe('GET /api/products/:slug', () => {
  it('404 bila produk tidak ada', async () => {
    mocks.productFindFirst.mockResolvedValue(null);

    const res = await request(app).get('/api/products/tidak-ada');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('mengembalikan detail produk', async () => {
    mocks.productFindFirst.mockResolvedValue(sampleProduct);

    const res = await request(app).get('/api/products/kaos-komunitas');

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Kaos Komunitas Custom');
  });
});

describe('GET /api/business-settings/public', () => {
  it('hanya mengembalikan key yang diizinkan', async () => {
    mocks.settingFindMany.mockResolvedValue([
      { key: 'business_name', value: 'PIJAR KONVEKSI' },
    ]);

    const res = await request(app).get('/api/business-settings/public');

    expect(res.status).toBe(200);
    expect(res.body.data.business_name).toBe('PIJAR KONVEKSI');
    expect(res.body.data.session_secret).toBeUndefined();
  });
});

describe('GET /api/gallery', () => {
  it('mengembalikan item dan pagination', async () => {
    mocks.galleryFindMany.mockResolvedValue([
      {
        id: 1,
        title: 'Contoh',
        description: null,
        imageUrl: '/uploads/a.webp',
        altText: 'Contoh',
        sortOrder: 0,
        product: null,
      },
    ]);
    mocks.galleryCount.mockResolvedValue(1);

    const res = await request(app).get('/api/gallery');

    expect(res.status).toBe(200);
    expect(res.body.pagination.total).toBe(1);
  });
});

describe('GET /api/content/:pageKey', () => {
  it('mengembalikan section konten publik', async () => {
    mocks.pageContentFindMany.mockResolvedValue([
      { sectionKey: 'hero', contentJson: { title: 'Halo' }, sortOrder: 1 },
    ]);

    const res = await request(app).get('/api/content/home');

    expect(res.status).toBe(200);
    expect(res.body.data[0].sectionKey).toBe('hero');
    expect(mocks.pageContentFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { pageKey: 'home', isVisible: true } }),
    );
  });
});

describe('Admin auth', () => {
  it('menolak login dengan credential salah', async () => {
    mocks.adminFindUnique.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/admin/auth/login')
      .send({ email: 'tidak-ada@example.com', password: 'salah' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('menolak akses dashboard tanpa session', async () => {
    const res = await request(app).get('/api/admin/dashboard');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('menolak /me tanpa session', async () => {
    const res = await request(app).get('/api/admin/auth/me');

    expect(res.status).toBe(401);
  });

  it('menolak mutasi kategori tanpa session', async () => {
    const res = await request(app)
      .post('/api/admin/categories')
      .send({ name: 'Kategori Uji' });

    expect(res.status).toBe(401);
  });

  it('menolak mutasi galeri tanpa session', async () => {
    const res = await request(app)
      .post('/api/admin/gallery')
      .send({ imageUrl: 'https://example.com/a.jpg', altText: 'Contoh' });

    expect(res.status).toBe(401);
  });

  it('menolak mutasi konten tanpa session', async () => {
    const res = await request(app)
      .post('/api/admin/content')
      .send({ pageKey: 'home', sectionKey: 'hero', contentJson: {} });

    expect(res.status).toBe(401);
  });

  it('menolak mutasi pengaturan tanpa session', async () => {
    const res = await request(app).patch('/api/admin/settings').send({ business_name: 'X' });

    expect(res.status).toBe(401);
  });

  it('menolak mutasi akun admin tanpa session', async () => {
    const res = await request(app).post('/api/admin/users').send({
      name: 'Admin Uji',
      email: 'uji@example.com',
      password: 'password123',
    });

    expect(res.status).toBe(401);
  });

  it('menolak upload tanpa session', async () => {
    const res = await request(app).post('/api/admin/uploads');

    expect(res.status).toBe(401);
  });
});
