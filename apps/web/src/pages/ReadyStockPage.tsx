import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { EmptyState } from '../components/ui/EmptyState';
import { ProductCard } from '../components/ui/ProductCard';
import { PageHeader } from '../components/layout/PageHeader';
import { useCatalog } from '../lib/catalog';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

export function ReadyStockPage() {
  usePageTitle('Ready Stock');

  const { products, loading } = useCatalog();
  const { whatsappLink } = useSettings();
  const readyStock = products.filter((product) => product.saleMode === 'READY_STOCK');

  return (
    <>
      <PageHeader
        eyebrow="Ready Stock"
        title="Produk siap kirim"
        description="Produk ready stock dapat dibeli melalui marketplace. Stok ditandai tersedia atau habis."
      />

      <section className="bg-ink-50 py-12 sm:py-16">
        <Container>
          <div className="rounded-2xl border border-brand-200 bg-brand-50 px-5 py-4 text-sm text-brand-900">
            Pembelian ready stock diarahkan ke marketplace. Transaksi dan pembayaran diselesaikan
            di sana.
          </div>

          {loading ? (
            <p className="mt-8 text-sm text-neutral-500">Memuat ready stock…</p>
          ) : readyStock.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {readyStock.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="Belum ada produk ready stock"
                description="Produk ready stock akan tampil di sini setelah admin menambahkan data dan link marketplace."
                action={
                  <ButtonLink
                    to={whatsappLink('Halo PIJAR KONVEKSI, saya ingin bertanya produk ready stock.')}
                  >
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
