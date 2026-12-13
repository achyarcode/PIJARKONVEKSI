import { PrismaClient } from '@prisma/client';
import { config } from 'dotenv';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

config({ path: ['.env', '../../.env'] });

const SITE_URL = (process.env.SITE_URL ?? 'https://pijarkonveksi.com').replace(/\/$/, '');
const prisma = new PrismaClient();

const staticPaths = [
  '/',
  '/about',
  '/services',
  '/products',
  '/ready-stock',
  '/gallery',
  '/contact',
  '/privacy',
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function urlEntry(path: string, lastmod?: Date): string {
  const parts = [`    <loc>${escapeXml(`${SITE_URL}${path}`)}</loc>`];

  if (lastmod) {
    parts.push(`    <lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`);
  }

  return `  <url>\n${parts.join('\n')}\n  </url>`;
}

async function main() {
  const products = await prisma.product.findMany({
    where: { status: 'PUBLISHED' },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  });

  const entries = [
    ...staticPaths.map((path) => urlEntry(path)),
    ...products.map((product) => urlEntry(`/products/${product.slug}`, product.updatedAt)),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
  const output = resolve(process.cwd(), 'apps/web/public/sitemap.xml');

  await writeFile(output, xml, 'utf8');
  console.log(`Sitemap ditulis: ${output} (${entries.length} URL)`);
}

main()
  .catch((error) => {
    console.error('Gagal membuat sitemap:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
