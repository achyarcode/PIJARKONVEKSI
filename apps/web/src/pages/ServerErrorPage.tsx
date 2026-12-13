import { buttonClasses } from '../components/ui/button-styles';
import { usePageTitle } from '../lib/usePageTitle';

export function ServerErrorPage({ onRetry }: { onRetry?: () => void }) {
  usePageTitle('Kesalahan server');

  return (
    <section className="bg-ink-950 py-24 text-white">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="text-7xl font-black text-brand-400 sm:text-8xl">500</p>
        <h1 className="mt-4 text-3xl font-black sm:text-4xl">Terjadi kesalahan</h1>
        <p className="mx-auto mt-3 max-w-md text-neutral-300">
          Maaf, halaman gagal dimuat. Coba muat ulang atau kembali ke beranda.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {onRetry ? (
            <button type="button" className={buttonClasses('primary', 'lg')} onClick={onRetry}>
              Muat Ulang
            </button>
          ) : (
            <button
              type="button"
              className={buttonClasses('primary', 'lg')}
              onClick={() => window.location.reload()}
            >
              Muat Ulang
            </button>
          )}
          <a href="/" className={buttonClasses('outlineLight', 'lg')}>
            Kembali ke Beranda
          </a>
        </div>
      </div>
    </section>
  );
}
