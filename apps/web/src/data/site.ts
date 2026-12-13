export const site = {
  name: 'PIJAR KONVEKSI',
  tagline: 'Wujudkan Kebutuhan Pakaian Anda Bersama Pijar Konveksi.',
  description:
    'Layanan pembuatan pakaian berdasarkan pesanan dan pilihan pakaian jadi untuk seragam, komunitas, perusahaan, hingga produk fashion.',
  whatsapp: {
    display: '0812-1630-1667',
    url: 'https://wa.me/6281216301667',
  },
  instagram: {
    handle: '@pijarkonveksi_',
    url: 'https://instagram.com/pijarkonveksi_',
  },
  tiktok: {
    handle: '@pijarkonveksi_',
    url: 'https://tiktok.com/@pijarkonveksi_',
  },
  email: 'pijar.konveksi80@gmail.com',
  address: 'Perum Puri Astapada Indah 2 Blok A3, Jombang, Jawa Timur',
  hours: 'Senin–Sabtu, 08.00–15.30',
  closedNote: 'Hari lainnya libur',
  mapsQuery: 'Perum Puri Astapada Indah 2 Blok A3, Jombang, Jawa Timur',
} as const;

export function whatsappLink(message?: string): string {
  return message
    ? `${site.whatsapp.url}?text=${encodeURIComponent(message)}`
    : site.whatsapp.url;
}

export const categories = ['Seragam', 'Kaos', 'Jaket', 'Kemeja', 'Celana', 'Trining'] as const;
export type Category = string;

export const services = [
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
  'Training',
] as const;

export const categoryMeta: { name: Category; description: string }[] = [
  { name: 'Seragam', description: 'Seragam kerja, sekolah, komunitas, dan olahraga.' },
  { name: 'Kaos', description: 'Kaos komunitas, polo, dan hoodie custom.' },
  { name: 'Jaket', description: 'Jaket custom sesuai kebutuhan komunitas atau brand.' },
  { name: 'Kemeja', description: 'Kemeja custom untuk kerja, organisasi, dan komunitas.' },
  { name: 'Celana', description: 'Celana custom untuk seragam dan kebutuhan lainnya.' },
  { name: 'Training', description: 'Pakaian training custom sesuai desain Anda.' },
];

export const materials = [
  'Cotton Combed 30s',
  'Cotton Combed 24s',
  'Combed Baby Tery',
  'Fleece',
  'Lacoste',
  'Drill',
  'Kanvas',
  'Taslan',
];

export const sizes = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'XXXXL'];
export const techniques = ['Sablon', 'Bordir'];

export const productionEstimates: { category: Category; days: number }[] = [
  { category: 'Seragam', days: 7 },
  { category: 'Kaos', days: 5 },
  { category: 'Jaket', days: 14 },
  { category: 'Kemeja', days: 11 },
  { category: 'Training', days: 11 },
  { category: 'Celana', days: 14 },
];

export const facts = [
  { label: 'Minimal order', value: '100 pcs' },
  { label: 'Estimasi produksi', value: '5–14 hari kerja' },
  { label: 'Kategori produk', value: '6 kategori' },
  { label: 'Ukuran', value: 'S–XXXXL' },
];

export const aboutLead = site.tagline;
export const aboutParagraphs = [
  'Kami menyediakan layanan pembuatan pakaian berdasarkan pesanan dan berbagai pilihan pakaian jadi dengan kualitas terbaik. Mulai dari kebutuhan seragam, pakaian komunitas, pakaian perusahaan, hingga produk fashion, kami siap menghadirkan hasil produksi yang sesuai dengan kebutuhan dan keinginan Anda.',
  'Kualitas, kenyamanan, dan kepuasan pelanggan adalah prioritas kami.',
];

export const commitments = [
  { title: 'Kualitas', description: 'Mengutamakan hasil produksi yang rapi dan sesuai kebutuhan.' },
  { title: 'Kenyamanan', description: 'Memilih bahan dan ukuran yang sesuai dengan pemakaian.' },
  {
    title: 'Kepuasan pelanggan',
    description: 'Mendampingi konsultasi spesifikasi hingga produksi.',
  },
];

export type ProductSpecification = { label: string; value: string };

export type SaleMode = 'CUSTOM_ORDER' | 'READY_STOCK';
export type StockStatus = 'AVAILABLE' | 'OUT_OF_STOCK';

export type Product = {
  slug: string;
  name: string;
  category: Category;
  summary: string;
  description: string;
  productionDays: number;
  saleMode: SaleMode;
  stockStatus: StockStatus;
  marketplaceUrl?: string;
  marketplaceName?: string;
  isFeatured?: boolean;
  imageUrl?: string;
  specifications?: ProductSpecification[];
  placeholder: boolean;
};

/**
 * Data contoh untuk pengembangan. Belum ada produk/foto final dari pemilik.
 * Jangan dianggap sebagai katalog final; admin akan mengisi lewat dashboard.
 */
export const products: Product[] = [
  {
    slug: 'seragam-sekolah',
    name: 'Seragam Sekolah Custom',
    category: 'Seragam',
    summary: 'Seragam sekolah custom dengan bahan dan ukuran sesuai kebutuhan.',
    description:
      'Pembuatan seragam sekolah berdasarkan pesanan. Bahan, warna, ukuran, dan teknik aplikasi disesuaikan dengan kebutuhan sekolah.',
    productionDays: 7,
    saleMode: 'CUSTOM_ORDER',
    stockStatus: 'AVAILABLE',
    placeholder: true,
  },
  {
    slug: 'seragam-kerja-perusahaan',
    name: 'Seragam Kerja/Perusahaan',
    category: 'Seragam',
    summary: 'Seragam kerja dan perusahaan dengan desain profesional.',
    description:
      'Pembuatan seragam kerja atau perusahaan berdasarkan pesanan, dengan pilihan bahan dan teknik sablon atau bordir.',
    productionDays: 7,
    saleMode: 'CUSTOM_ORDER',
    stockStatus: 'AVAILABLE',
    placeholder: true,
  },
  {
    slug: 'kaos-komunitas',
    name: 'Kaos Komunitas Custom',
    category: 'Kaos',
    summary: 'Kaos komunitas dengan bahan Combed dan teknik sablon atau bordir.',
    description:
      'Kaos komunitas custom dengan pilihan Cotton Combed 24s/30s, ukuran S–XXXXL, dan warna custom sesuai kebutuhan.',
    productionDays: 5,
    saleMode: 'CUSTOM_ORDER',
    stockStatus: 'AVAILABLE',
    placeholder: true,
  },
  {
    slug: 'jaket-custom',
    name: 'Jaket Custom',
    category: 'Jaket',
    summary: 'Jaket custom untuk komunitas, organisasi, atau brand.',
    description:
      'Pembuatan jaket custom dengan pilihan bahan seperti Flece, Drill, Kanvas, atau Taslan sesuai kebutuhan.',
    productionDays: 14,
    saleMode: 'CUSTOM_ORDER',
    stockStatus: 'AVAILABLE',
    placeholder: true,
  },
  {
    slug: 'kemeja-custom',
    name: 'Kemeja Custom',
    category: 'Kemeja',
    summary: 'Kemeja custom untuk kerja, organisasi, dan komunitas.',
    description:
      'Kemeja custom berdasarkan pesanan dengan pilihan bahan, ukuran, dan teknik bordir atau sablon.',
    productionDays: 11,
    saleMode: 'CUSTOM_ORDER',
    stockStatus: 'AVAILABLE',
    placeholder: true,
  },
  {
    slug: 'celana-custom',
    name: 'Celana Custom',
    category: 'Celana',
    summary: 'Celana custom untuk seragam dan kebutuhan lainnya.',
    description:
      'Pembuatan celana custom dengan bahan dan ukuran yang disesuaikan dengan kebutuhan pemesanan.',
    productionDays: 14,
    saleMode: 'CUSTOM_ORDER',
    stockStatus: 'AVAILABLE',
    placeholder: true,
  },
  {
    slug: 'trining-custom',
    name: 'Training Custom',
    category: 'Training',
    summary: 'Pakaian training custom sesuai desain dan kebutuhan.',
    description:
      'Pakaian training custom untuk komunitas, sekolah, atau organisasi dengan bahan dan desain sesuai kebutuhan.',
    productionDays: 11,
    saleMode: 'CUSTOM_ORDER',
    stockStatus: 'AVAILABLE',
    placeholder: true,
  },
];

export type GalleryItem = {
  title: string;
  clientName?: string;
  description?: string;
  category?: Category;
  imageUrl?: string;
  placeholder: boolean;
};

/**
 * Placeholder galeri sampai foto hasil produksi tersedia.
 */
export const galleryItems: GalleryItem[] = [
  { title: 'Seragam sekolah', category: 'Seragam', placeholder: true },
  { title: 'Kaos komunitas', category: 'Kaos', placeholder: true },
  { title: 'Jaket custom', category: 'Jaket', placeholder: true },
  { title: 'Kemeja custom', category: 'Kemeja', placeholder: true },
  { title: 'Celana custom', category: 'Celana', placeholder: true },
  { title: 'Trining custom', category: 'Training', placeholder: true },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}
