import { useSearchParams } from 'react-router-dom';
import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { EmptyState } from '../components/ui/EmptyState';
import { ProductCard } from '../components/ui/ProductCard';
import { PageHeader } from '../components/layout/PageHeader';
import type { Category } from '../data/site';
import { useCatalog } from '../lib/catalog';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

type CategoryFilter = 'Semua' | Category;
type SaleModeFilter = 'CUSTOM_ORDER' | 'READY_STOCK';

export function ProductsPage() {
  usePageTitle('Katalog');

  const { products, categories, loading, source } = useCatalog();
  const { whatsappLink } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCategory = searchParams.get('category');
  const activeCategory: CategoryFilter = categories.includes(rawCategory as Category)
    ? (rawCategory as Category)
    : 'Semua';
  const activeMode: SaleModeFilter =
    searchParams.get('mode') === 'READY_STOCK' ? 'READY_STOCK' : 'CUSTOM_ORDER';

  const filters: CategoryFilter[] = ['Semua', ...categories];
  const modeProducts = products.filter((product) => product.saleMode === activeMode);
  const filtered =
    activeCategory === 'Semua'
      ? modeProducts
      : modeProducts.filter((product) => product.category === activeCategory);

  const headerTitle = activeMode === 'READY_STOCK' ? 'Produk ready stock' : 'Produk custom order';
  const headerDescription =
    activeMode === 'READY_STOCK'
      ? 'Produk siap kirim; pembelian diarahkan ke marketplace.'
      : 'Jelajahi produk custom PIJAR KONVEKSI. Harga ditampilkan sebagai hubungi untuk penawaran.';

  function setCategory(filter: CategoryFilter) {
    const params = new URLSearchParams(searchParams);

    if (filter === 'Semua') {
      params.delete('category');
    } else {
      params.set('category', filter);
    }

    setSearchParams(params);
  }

  function setMode(mode: SaleModeFilter) {
    const params = new URLSearchParams(searchParams);

    if (mode === 'CUSTOM_ORDER') {
      params.delete('mode');
    } else {
      params.set('mode', mode);
    }

    params.delete('category');
    setSearchParams(params);
  }

  return (
    <>
      <PageHeader eyebrow="Katalog" title={headerTitle} description={headerDescription} />

      <section className="bg-ink-50 py-12 sm:py-16">
        <Container>
          <div className="rounded-2xl border border-brand-200 bg-brand-50 px-5 py-4 text-sm text-brand-900">
            {loading ? (
              <span>Memuat katalog…</span>
            ) : source === 'api' ? (
              <span>
                <strong>Katalog API:</strong> data dimuat dari database. Foto dan produk final dapat
                dilengkapi lewat admin.
              </span>
            ) : (
              <span>
                <strong>Data contoh:</strong> API/database belum terhubung; menampilkan data contoh
                sampai backend aktif.
              </span>
            )}
          </div>

          <div className="mt-6 inline-flex rounded-full border border-neutral-300 bg-white p-1">
            <button
              type="button"
              onClick={() => setMode('CUSTOM_ORDER')}
              aria-pressed={activeMode === 'CUSTOM_ORDER'}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                activeMode === 'CUSTOM_ORDER'
                  ? 'bg-ink-900 text-white'
                  : 'text-neutral-700 hover:text-brand-700'
              }`}
            >
              Custom Order
            </button>
            <button
              type="button"
              onClick={() => setMode('READY_STOCK')}
              aria-pressed={activeMode === 'READY_STOCK'}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                activeMode === 'READY_STOCK'
                  ? 'bg-ink-900 text-white'
                  : 'text-neutral-700 hover:text-brand-700'
              }`}
            >
              Ready Stock
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setCategory(filter)}
                aria-pressed={activeCategory === filter}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  activeCategory === filter
                    ? 'bg-ink-900 text-white'
                    : 'border border-neutral-300 bg-white text-neutral-700 hover:border-brand-400 hover:text-brand-700'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <p className="mt-4 text-sm text-neutral-500">
            {filtered.length} produk {activeMode === 'READY_STOCK' ? 'ready stock' : 'custom'}{' '}
            ditampilkan
          </p>

          {filtered.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState
                title={
                  activeMode === 'READY_STOCK'
                    ? 'Belum ada produk ready stock'
                    : 'Belum ada produk pada kategori ini'
                }
                description={
                  activeMode === 'READY_STOCK'
                    ? 'Produk ready stock akan tampil di sini setelah admin menambahkan data dan link marketplace.'
                    : 'Katalog sedang disiapkan. Silakan hubungi kami untuk kebutuhan produk ini.'
                }
                action={
                  <ButtonLink to={whatsappLink('Halo PIJAR KONVEKSI, saya ingin bertanya produk.')}>
                    Tanya via WhatsApp
                  </ButtonLink>
                }
              />
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
