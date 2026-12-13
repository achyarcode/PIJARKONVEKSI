export type SectionFormKind = 'hero' | 'readyStock' | 'gallery' | 'intro' | 'list';

export type SectionDefinition = {
  pageKey: string;
  sectionKey: string;
  label: string;
  description: string;
  form: SectionFormKind;
  active: boolean;
  defaultContent: Record<string, unknown>;
};

export const pageKeys = ['home', 'about', 'services', 'contact'] as const;

export const sectionCatalog: SectionDefinition[] = [
  {
    pageKey: 'home',
    sectionKey: 'hero',
    label: 'Beranda — Hero',
    description:
      'Bagian paling atas homepage: judul besar, deskripsi, pills, dan dua tombol CTA.',
    form: 'hero',
    active: true,
    defaultContent: {
      eyebrow: 'Konveksi & Custom Apparel',
      title: 'Wujudkan Kebutuhan Pakaian Anda Bersama Pijar Konveksi.',
      description:
        'Layanan pembuatan pakaian berdasarkan pesanan dan pilihan pakaian jadi untuk seragam, komunitas, perusahaan, hingga produk fashion.',
      pills: ['Minimal order 100 pcs', 'Sablon & bordir', 'Ukuran S–XXXXL', 'Warna custom'],
      primaryCta: { label: 'Konsultasi via WhatsApp', url: 'https://wa.me/6281216301667' },
      secondaryCta: { label: 'Lihat Katalog', url: '/products' },
    },
  },
  {
    pageKey: 'home',
    sectionKey: 'readyStock',
    label: 'Beranda — Ready Stock',
    description: 'Judul dan deskripsi bagian ready stock di homepage.',
    form: 'readyStock',
    active: true,
    defaultContent: {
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
    label: 'Beranda — Galeri',
    description: 'Judul dan deskripsi galeri hasil produksi yang bergulir di homepage.',
    form: 'gallery',
    active: true,
    defaultContent: {
      eyebrow: 'Galeri',
      title: 'Contoh hasil produksi',
      description: 'Foto asli hasil produksi akan ditampilkan setelah tersedia.',
    },
  },
  {
    pageKey: 'about',
    sectionKey: 'intro',
    label: 'Tentang — Intro',
    description: 'Judul dan paragraf pembuka di halaman Tentang.',
    form: 'intro',
    active: true,
    defaultContent: {
      title: 'Wujudkan Kebutuhan Pakaian Anda Bersama Pijar Konveksi.',
      description:
        'Kami menyediakan layanan pembuatan pakaian berdasarkan pesanan dan berbagai pilihan pakaian jadi dengan kualitas terbaik. Mulai dari kebutuhan seragam, pakaian komunitas, pakaian perusahaan, hingga produk fashion, kami siap menghadirkan hasil produksi yang sesuai dengan kebutuhan dan keinginan Anda.\n\nKualitas, kenyamanan, dan kepuasan pelanggan adalah prioritas kami.',
    },
  },
  {
    pageKey: 'services',
    sectionKey: 'intro',
    label: 'Layanan — Intro',
    description: 'Judul dan deskripsi pembuka di halaman Layanan.',
    form: 'intro',
    active: true,
    defaultContent: {
      title: 'Solusi produksi apparel sesuai kebutuhan',
      description:
        'Dari seragam hingga pakaian komunitas dan produk fashion, kami melayani pesanan custom dengan bahan dan teknik yang dapat disesuaikan.',
    },
  },
  {
    pageKey: 'services',
    sectionKey: 'list',
    label: 'Layanan — Daftar Layanan',
    description: 'Daftar layanan yang tampil di halaman Layanan (satu item per baris).',
    form: 'list',
    active: true,
    defaultContent: {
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
    label: 'Kontak — Intro',
    description: 'Judul dan deskripsi pembuka di halaman Kontak.',
    form: 'intro',
    active: true,
    defaultContent: {
      title: 'Hubungi PIJAR KONVEKSI',
      description:
        'Konsultasikan kebutuhan seragam, kaos, jaket, kemeja, celana, atau trining Anda.',
    },
  },
];

export function getSectionDefinition(
  pageKey: string,
  sectionKey: string,
): SectionDefinition | undefined {
  return sectionCatalog.find(
    (section) => section.pageKey === pageKey && section.sectionKey === sectionKey,
  );
}

export function isCatalogSection(pageKey: string, sectionKey: string): boolean {
  return Boolean(getSectionDefinition(pageKey, sectionKey));
}
