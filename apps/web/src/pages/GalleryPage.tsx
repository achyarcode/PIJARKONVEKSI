import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { EmptyState } from '../components/ui/EmptyState';
import { PlaceholderVisual } from '../components/ui/PlaceholderVisual';
import { PageHeader } from '../components/layout/PageHeader';
import { useCatalog } from '../lib/catalog';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

export function GalleryPage() {
  usePageTitle('Galeri');

  const { gallery, loading, source } = useCatalog();
  const { whatsappLink } = useSettings();

  return (
    <>
      <PageHeader
        eyebrow="Galeri"
        title="Galeri hasil produksi"
        description="Contoh hasil produksi PIJAR KONVEKSI. Foto asli akan ditampilkan setelah tersedia."
      />

      <section className="bg-ink-50 py-12 sm:py-16">
        <Container>
          <div className="rounded-2xl border border-brand-200 bg-brand-50 px-5 py-4 text-sm text-brand-900">
            {loading ? (
              <span>Memuat galeri…</span>
            ) : source === 'api' ? (
              <span>
                {gallery.some((item) => !item.placeholder) ? (
                  <>
                    <strong>Galeri API:</strong> data dimuat dari database.
                  </>
                ) : (
                  <>
                    <strong>Galeri API aktif:</strong> foto belum tersedia; menampilkan placeholder
                    sampai admin mengunggah foto.
                  </>
                )}
              </span>
            ) : (
              <span>
                <strong>Data contoh:</strong> foto hasil produksi belum tersedia; tile di bawah
                adalah placeholder sampai admin mengunggah foto.
              </span>
            )}
          </div>

          {gallery.length > 0 ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item) => (
                <figure
                  key={`${item.title}-${item.category ?? 'lain'}`}
                  className="group relative overflow-hidden rounded-3xl border border-neutral-200 bg-ink-950 shadow-lg shadow-black/10"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <PlaceholderVisual label={item.title} aspect="aspect-[4/5]" />
                  )}
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pb-4 pt-16">
                    {item.clientName ? (
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-300">
                        {item.clientName}
                      </p>
                    ) : null}
                    <p className="mt-1 text-sm font-semibold text-white">{item.title}</p>
                    {item.category ? (
                      <p className="text-xs text-neutral-300">{item.category}</p>
                    ) : null}
                    {item.description ? (
                      <p
                        className="mt-2 line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-neutral-200"
                        title={item.description}
                      >
                        {item.description}
                      </p>
                    ) : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="Galeri belum tersedia"
                description="Foto hasil produksi akan ditampilkan di sini setelah tersedia."
                action={
                  <ButtonLink to={whatsappLink('Halo PIJAR KONVEKSI, saya ingin bertanya.')}>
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
