import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { usePageTitle } from '../lib/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Halaman tidak ditemukan');

  return (
    <section className="bg-ink-950 py-24 text-white">
      <Container className="text-center">
        <p className="text-7xl font-black text-brand-400 sm:text-8xl">404</p>
        <h1 className="mt-4 text-3xl font-black sm:text-4xl">Halaman tidak ditemukan</h1>
        <p className="mx-auto mt-3 max-w-md text-neutral-300">
          Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/">Kembali ke Beranda</ButtonLink>
          <ButtonLink to="/products" variant="outlineLight">
            Lihat Katalog
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
