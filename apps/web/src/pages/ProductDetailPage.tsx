import { Link, useParams } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { EmptyState } from '../components/ui/EmptyState';
import { PlaceholderVisual } from '../components/ui/PlaceholderVisual';
import { ProductCard } from '../components/ui/ProductCard';
import { useCatalog } from '../lib/catalog';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products, loading } = useCatalog();
  const { whatsappLink, settings } = useSettings();

  const product = slug ? products.find((item) => item.slug === slug) : undefined;

  usePageTitle(product ? product.name : 'Produk tidak ditemukan');

  if (loading) {
    return (
      <section className="bg-ink-50 py-20">
        <Container>
          <p className="text-sm text-neutral-500">Memuat produk…</p>
        </Container>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="bg-ink-50 py-20">
        <Container>
          <EmptyState
            title="Produk tidak ditemukan"
            description="Produk yang Anda cari tidak tersedia atau sudah dipindahkan."
            action={<ButtonLink to="/products">Kembali ke Katalog</ButtonLink>}
          />
        </Container>
      </section>
    );
  }

  const related = products.filter(
    (item) => item.category === product.category && item.slug !== product.slug,
  );

  const sizeRange =
    settings.sizes.length > 0
      ? `${settings.sizes[0]}–${settings.sizes[settings.sizes.length - 1]}`
      : 'S–XXXXL';

  const fallbackSpecs = [
    { label: 'Kategori', value: product.category },
    { label: 'Bahan', value: settings.materials.join(', ') },
    { label: 'Ukuran', value: sizeRange },
    { label: 'Teknik', value: settings.techniques.join(', ') },
    { label: 'Warna', value: 'Custom' },
    { label: 'Minimal order', value: `${settings.minOrder} pcs` },
    { label: 'Estimasi produksi', value: `~${product.productionDays} hari kerja` },
  ];

  const specs =
    product.specifications && product.specifications.length > 0
      ? [{ label: 'Kategori', value: product.category }, ...product.specifications]
      : fallbackSpecs;

  return (
    <>
      <div className="border-b border-neutral-200 bg-white">
        <Container className="py-4">
          <nav
            className="flex flex-wrap items-center gap-2 text-sm text-neutral-500"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="hover:text-brand-700">
              Beranda
            </Link>
            <span aria-hidden>/</span>
            <Link to="/products" className="hover:text-brand-700">
              Katalog
            </Link>
            <span aria-hidden>/</span>
            <span className="font-semibold text-ink-900">{product.name}</span>
          </nav>
        </Container>
      </div>

      <section className="bg-ink-50 py-12 sm:py-16">
        <Container className="grid gap-10 lg:grid-cols-2 lg:items-start">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-[4/3] w-full rounded-3xl border border-neutral-200 object-cover"
              loading="lazy"
            />
          ) : (
            <PlaceholderVisual
              label={product.name}
              aspect="aspect-[4/3]"
              className="w-full rounded-3xl border border-neutral-200"
            />
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="light">{product.category}</Badge>
              {product.saleMode === 'READY_STOCK' ? (
                <>
                  <Badge tone="brand">Ready Stock</Badge>
                  <Badge tone={product.stockStatus === 'OUT_OF_STOCK' ? 'danger' : 'success'}>
                    {product.stockStatus === 'OUT_OF_STOCK' ? 'Stok habis' : 'Tersedia'}
                  </Badge>
                </>
              ) : (
                <Badge>Custom Order</Badge>
              )}
              {product.placeholder ? <Badge>Contoh produk</Badge> : null}
            </div>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-ink-900 sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-neutral-700">
              {product.description}
            </p>

            <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4">
              {product.saleMode === 'READY_STOCK' ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                    Pembelian
                  </p>
                  <p className="mt-1 text-xl font-bold text-brand-700">
                    {product.marketplaceUrl
                      ? `Beli di ${product.marketplaceName ?? 'Marketplace'}`
                      : 'Link marketplace belum tersedia'}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Transaksi dan pembayaran diselesaikan di marketplace.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                    Harga
                  </p>
                  <p className="mt-1 text-xl font-bold text-brand-700">
                    Hubungi untuk penawaran
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Harga menyesuaikan spesifikasi, bahan, teknik, dan kuantitas.
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {product.saleMode === 'READY_STOCK' ? (
                product.stockStatus === 'OUT_OF_STOCK' ? (
                  <Button variant="outline" size="lg" disabled>
                    Stok habis
                  </Button>
                ) : product.marketplaceUrl ? (
                  <ButtonLink to={product.marketplaceUrl} size="lg">
                    Beli di {product.marketplaceName ?? 'Marketplace'}
                  </ButtonLink>
                ) : (
                  <ButtonLink
                    to={whatsappLink(
                      `Halo PIJAR KONVEKSI, saya ingin menanyakan ketersediaan ${product.name}.`,
                    )}
                    size="lg"
                  >
                    Tanya Ketersediaan
                  </ButtonLink>
                )
              ) : (
                <ButtonLink
                  to={whatsappLink(
                    `Halo PIJAR KONVEKSI, saya ingin menanyakan produk ${product.name}.`,
                  )}
                  size="lg"
                >
                  Tanya Produk Ini
                </ButtonLink>
              )}
              <ButtonLink to="/products" variant="outline" size="lg">
                Katalog
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-y border-neutral-200 bg-white py-12 sm:py-16">
        <Container>
          <h2 className="text-2xl font-black text-ink-900">Spesifikasi</h2>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-2xl border border-neutral-200 bg-ink-50 p-4"
              >
                <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  {spec.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-ink-900">{spec.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-xs text-neutral-500">
            Spesifikasi dapat disesuaikan. Estimasi produksi bersifat indikatif dan dikonfirmasi
            saat pemesanan.
          </p>

          {settings.sizeChartUrl ? (
            <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-ink-900">Panduan ukuran</h3>
                <a
                  href={settings.sizeChartUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-brand-700 hover:text-brand-800"
                >
                  Buka gambar →
                </a>
              </div>
              <img
                src={settings.sizeChartUrl}
                alt="Panduan ukuran pakaian"
                className="mt-3 max-h-[520px] w-full rounded-xl border border-neutral-200 object-contain"
                loading="lazy"
              />
            </div>
          ) : null}
        </Container>
      </section>

      {related.length > 0 ? (
        <section className="bg-ink-50 py-12 sm:py-16">
          <Container>
            <h2 className="text-2xl font-black text-ink-900">Produk terkait</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
