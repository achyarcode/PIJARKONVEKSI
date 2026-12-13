import { PrismaClient, PriceType, ProductStatus, SaleMode, StockStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categories = [
  {
    name: 'Seragam',
    slug: 'seragam',
    description: 'Seragam kerja, sekolah, komunitas, dan olahraga.',
    sortOrder: 1,
  },
  {
    name: 'Kaos',
    slug: 'kaos',
    description: 'Kaos komunitas, polo, dan hoodie custom.',
    sortOrder: 2,
  },
  {
    name: 'Jaket',
    slug: 'jaket',
    description: 'Jaket custom sesuai kebutuhan komunitas atau brand.',
    sortOrder: 3,
  },
  {
    name: 'Kemeja',
    slug: 'kemeja',
    description: 'Kemeja custom untuk kerja, organisasi, dan komunitas.',
    sortOrder: 4,
  },
  {
    name: 'Celana',
    slug: 'celana',
    description: 'Celana custom untuk seragam dan kebutuhan lainnya.',
    sortOrder: 5,
  },
  {
    name: 'Trining',
    slug: 'trining',
    description: 'Pakaian training custom sesuai desain Anda.',
    sortOrder: 6,
  },
];

type SeedProduct = {
  slug: string;
  name: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  productionDays: string;
};

// Data contoh katalog. Ganti/dilengkapi lewat admin dashboard saat tersedia.
const products: SeedProduct[] = [
  {
    slug: 'seragam-sekolah',
    name: 'Seragam Sekolah Custom',
    categorySlug: 'seragam',
    shortDescription: 'Seragam sekolah custom dengan bahan dan ukuran sesuai kebutuhan.',
    description:
      'Pembuatan seragam sekolah berdasarkan pesanan. Bahan, warna, ukuran, dan teknik aplikasi disesuaikan dengan kebutuhan sekolah.',
    productionDays: '7 hari kerja',
  },
  {
    slug: 'seragam-kerja-perusahaan',
    name: 'Seragam Kerja/Perusahaan',
    categorySlug: 'seragam',
    shortDescription: 'Seragam kerja dan perusahaan dengan desain profesional.',
    description:
      'Pembuatan seragam kerja atau perusahaan berdasarkan pesanan, dengan pilihan bahan dan teknik sablon atau bordir.',
    productionDays: '7 hari kerja',
  },
  {
    slug: 'kaos-komunitas',
    name: 'Kaos Komunitas Custom',
    categorySlug: 'kaos',
    shortDescription: 'Kaos komunitas dengan bahan Combed dan teknik sablon atau bordir.',
    description:
      'Kaos komunitas custom dengan pilihan Cotton Combed 24s/30s, ukuran S–XXXXL, dan warna custom sesuai kebutuhan.',
    productionDays: '5 hari kerja',
  },
  {
    slug: 'jaket-custom',
    name: 'Jaket Custom',
    categorySlug: 'jaket',
    shortDescription: 'Jaket custom untuk komunitas, organisasi, atau brand.',
    description:
      'Pembuatan jaket custom dengan pilihan bahan seperti Flece, Drill, Kanvas, atau Taslan sesuai kebutuhan.',
    productionDays: '14 hari kerja',
  },
  {
    slug: 'kemeja-custom',
    name: 'Kemeja Custom',
    categorySlug: 'kemeja',
    shortDescription: 'Kemeja custom untuk kerja, organisasi, dan komunitas.',
    description:
      'Kemeja custom berdasarkan pesanan dengan pilihan bahan, ukuran, dan teknik bordir atau sablon.',
    productionDays: '11 hari kerja',
  },
  {
    slug: 'celana-custom',
    name: 'Celana Custom',
    categorySlug: 'celana',
    shortDescription: 'Celana custom untuk seragam dan kebutuhan lainnya.',
    description:
      'Pembuatan celana custom dengan bahan dan ukuran yang disesuaikan dengan kebutuhan pemesanan.',
    productionDays: '14 hari kerja',
  },
  {
    slug: 'trining-custom',
    name: 'Trining Custom',
    categorySlug: 'trining',
    shortDescription: 'Pakaian training custom sesuai desain dan kebutuhan.',
    description:
      'Pakaian training custom untuk komunitas, sekolah, atau organisasi dengan bahan dan desain sesuai kebutuhan.',
    productionDays: '11 hari kerja',
  },
];

const commonSpecifications = [
  { label: 'Bahan', value: 'Cotton Combed 24s/30s, Baby Tery, Flece, Drill, Kanvas, Taslan' },
  { label: 'Ukuran', value: 'S–XXXXL' },
  { label: 'Teknik', value: 'Sablon, bordir' },
  { label: 'Warna', value: 'Custom' },
  { label: 'Minimal order', value: '100 pcs' },
];

const businessSettings: Record<string, string> = {
  business_name: 'PIJAR KONVEKSI',
  whatsapp_number: '081216301667',
  instagram_url: 'https://instagram.com/pijarkonveksi_',
  tiktok_url: 'https://tiktok.com/@pijarkonveksi_',
  email: 'pijar.konveksi80@gmail.com',
  address: 'Perum Puri Astapada Indah 2 Blok A3, Jombang, Jawa Timur',
  operating_hours: 'Senin–Sabtu, 08.00–15.30; hari lainnya libur',
  closed_note: 'Hari lainnya libur',
  maps_query: '-7.521913933036209, 112.22633317234731',
  product_materials:
    'Cotton Combed 30s\nCotton Combed 24s\nCombed Baby Tery\nFlece\nDrill\nKanvas\nTaslan',
  product_sizes: 'S\nM\nL\nXL\nXXL\nXXXL\nXXXXL',
  product_techniques: 'Sablon\nBordir',
  min_order_qty: '100',
  production_estimates: JSON.stringify([
    { category: 'Seragam', days: 7 },
    { category: 'Kaos', days: 5 },
    { category: 'Jaket', days: 14 },
    { category: 'Kemeja', days: 11 },
    { category: 'Trining', days: 11 },
    { category: 'Celana', days: 14 },
  ]),
  size_chart_url: '',
  about_summary:
    'Wujudkan Kebutuhan Pakaian Anda Bersama Pijar Konveksi. Kami menyediakan layanan pembuatan pakaian berdasarkan pesanan dan berbagai pilihan pakaian jadi untuk seragam, komunitas, perusahaan, hingga produk fashion.',
};

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        sortOrder: category.sortOrder,
      },
      create: category,
    });
  }

  for (const product of products) {
    const category = await prisma.category.findUniqueOrThrow({
      where: { slug: product.categorySlug },
    });

    const saved = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        categoryId: category.id,
        shortDescription: product.shortDescription,
        description: product.description,
        priceType: PriceType.CONTACT_FOR_PRICE,
        saleMode: SaleMode.CUSTOM_ORDER,
        stockStatus: StockStatus.AVAILABLE,
        status: ProductStatus.PUBLISHED,
        publishedAt: new Date(),
      },
      create: {
        name: product.name,
        slug: product.slug,
        categoryId: category.id,
        shortDescription: product.shortDescription,
        description: product.description,
        priceType: PriceType.CONTACT_FOR_PRICE,
        saleMode: SaleMode.CUSTOM_ORDER,
        stockStatus: StockStatus.AVAILABLE,
        status: ProductStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });

    await prisma.productSpecification.deleteMany({ where: { productId: saved.id } });
    await prisma.productSpecification.createMany({
      data: [
        ...commonSpecifications,
        { label: 'Estimasi produksi', value: product.productionDays },
      ].map((spec, index) => ({
        productId: saved.id,
        label: spec.label,
        value: spec.value,
        sortOrder: index,
      })),
    });
  }

  for (const [key, value] of Object.entries(businessSettings)) {
    await prisma.businessSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const pageContents = [
    {
      pageKey: 'home',
      sectionKey: 'hero',
      sortOrder: 1,
      isVisible: true,
      contentJson: {
        eyebrow: 'Konveksi & Custom Apparel',
        title: 'Wujudkan Kebutuhan Pakaian Anda Bersama Pijar Konveksi.',
        description:
          'Layanan pembuatan pakaian berdasarkan pesanan dan pilihan pakaian jadi untuk seragam, komunitas, perusahaan, hingga produk fashion.',
        pills: ['Minimal order 100 pcs', 'Sablon & bordir', 'Ukuran S–XXXXL', 'Warna custom'],
        primaryCta: {
          label: 'Konsultasi via WhatsApp',
          url: 'https://wa.me/6281216301667',
        },
        secondaryCta: { label: 'Lihat Katalog', url: '/products' },
      },
    },
    {
      pageKey: 'home',
      sectionKey: 'readyStock',
      sortOrder: 2,
      isVisible: true,
      contentJson: {
        eyebrow: 'Ready Stock',
        title: 'Produk siap kirim',
        description:
          'Produk ready stock dapat dibeli melalui marketplace. Stok ditandai tersedia atau habis.',
        ctaLabel: 'Lihat Ready Stock',
        ctaUrl: '/ready-stock',
      },
    },
    {
      pageKey: 'home',
      sectionKey: 'gallery',
      sortOrder: 3,
      isVisible: true,
      contentJson: {
        eyebrow: 'Galeri',
        title: 'Contoh hasil produksi',
        description: 'Foto asli hasil produksi akan ditampilkan setelah tersedia.',
      },
    },
    {
      pageKey: 'about',
      sectionKey: 'intro',
      sortOrder: 1,
      isVisible: true,
      contentJson: {
        title: 'Wujudkan Kebutuhan Pakaian Anda Bersama Pijar Konveksi.',
        description:
          'Kami menyediakan layanan pembuatan pakaian berdasarkan pesanan dan berbagai pilihan pakaian jadi dengan kualitas terbaik. Mulai dari kebutuhan seragam, pakaian komunitas, pakaian perusahaan, hingga produk fashion, kami siap menghadirkan hasil produksi yang sesuai dengan kebutuhan dan keinginan Anda.\n\nKualitas, kenyamanan, dan kepuasan pelanggan adalah prioritas kami.',
      },
    },
    {
      pageKey: 'services',
      sectionKey: 'intro',
      sortOrder: 1,
      isVisible: true,
      contentJson: {
        title: 'Solusi produksi apparel sesuai kebutuhan',
        description:
          'Dari seragam hingga pakaian komunitas dan produk fashion, kami melayani pesanan custom dengan bahan dan teknik yang dapat disesuaikan.',
      },
    },
    {
      pageKey: 'services',
      sectionKey: 'list',
      sortOrder: 2,
      isVisible: true,
      contentJson: {
        items: [
          'Seragam Kerja/Perusahaan',
          'Seragam Sekolah',
          'Seragam Komunitas',
          'Seragam Olahraga',
          'Kaos Komunitas',
          'Kaos Polo',
          'Kaos Hoodie',
          'Jaket',
          'Kemeja',
          'Celana',
          'Trining',
        ],
      },
    },
    {
      pageKey: 'contact',
      sectionKey: 'intro',
      sortOrder: 1,
      isVisible: true,
      contentJson: {
        title: 'Hubungi PIJAR KONVEKSI',
        description:
          'Konsultasikan kebutuhan seragam, kaos, jaket, kemeja, celana, atau trining Anda.',
      },
    },
  ];

  for (const content of pageContents) {
    await prisma.pageContent.upsert({
      where: {
        pageKey_sectionKey: {
          pageKey: content.pageKey,
          sectionKey: content.sectionKey,
        },
      },
      update: {
        contentJson: content.contentJson,
        sortOrder: content.sortOrder,
        isVisible: content.isVisible,
      },
      create: content,
    });
  }

  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@pijarkonveksi.local';
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'AdminPijar123!';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { name: 'Admin PIJAR', passwordHash, isActive: true },
    create: {
      name: 'Admin PIJAR',
      email: adminEmail,
      passwordHash,
      isActive: true,
    },
  });

  if (!process.env.ADMIN_PASSWORD) {
    console.warn(
      'PERINGATAN: ADMIN_PASSWORD tidak di-set. Password admin default dipakai untuk development. Ganti sebelum production.',
    );
  }

  console.log(
    `Seed selesai: ${categories.length} kategori, ${products.length} produk, ${Object.keys(businessSettings).length} pengaturan, ${pageContents.length} konten halaman.`,
  );
}

main()
  .catch((error) => {
    console.error('Seed gagal:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
