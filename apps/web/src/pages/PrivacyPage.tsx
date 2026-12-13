import { Container } from '../components/ui/Container';
import { PageHeader } from '../components/layout/PageHeader';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

export function PrivacyPage() {
  usePageTitle('Kebijakan Privasi');

  const { settings } = useSettings();

  return (
    <>
      <PageHeader
        eyebrow="Privasi"
        title="Kebijakan Privasi"
        description="Bagaimana PIJAR KONVEKSI mengelola data melalui website ini."
      />

      <section className="bg-ink-50 py-12 sm:py-16">
        <Container className="max-w-3xl">
          <div className="space-y-8 rounded-3xl border border-neutral-200 bg-white p-6 text-sm leading-relaxed text-neutral-700 sm:p-8">
            <div>
              <h2 className="text-lg font-bold text-ink-900">1. Data yang dikumpulkan</h2>
              <p className="mt-2">
                Website ini tidak menyediakan akun pelanggan, keranjang, atau checkout online. Data
                yang Anda kirim melalui WhatsApp, email, atau kanal kontak lain (misalnya nama,
                kontak, dan kebutuhan pesanan) hanya digunakan untuk menanggapi pertanyaan dan
                memproses pesanan.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-ink-900">2. Pembelian ready stock</h2>
              <p className="mt-2">
                Pembelian produk ready stock diarahkan ke marketplace pihak ketiga. Data transaksi
                dan pembayaran di marketplace diatur oleh kebijakan privasi marketplace tersebut,
                bukan oleh website ini.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-ink-900">3. Cookie</h2>
              <p className="mt-2">
                Website publik tidak memakai cookie pelacakan. Cookie sesi hanya digunakan untuk
                autentikasi admin agar dapat mengelola konten dan katalog.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-ink-900">4. Analitik</h2>
              <p className="mt-2">
                Saat ini website belum menggunakan layanan analitik. Jika nanti diaktifkan, jenis
                data dan tujuannya akan diungkapkan pada halaman ini.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-ink-900">5. Penyimpanan &amp; keamanan</h2>
              <p className="mt-2">
                Akses data dibatasi untuk pengelola usaha. Kami tidak menjual atau membagikan data
                pelanggan untuk tujuan pemasaran pihak ketiga.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-ink-900">6. Pertanyaan</h2>
              <p className="mt-2">
                Untuk pertanyaan tentang data, hubungi{' '}
                <a className="font-semibold text-brand-700 hover:text-brand-800" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
                .
              </p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-ink-900">7. Perubahan kebijakan</h2>
              <p className="mt-2">
                Kebijakan ini dapat diperbarui sesuai kebutuhan usaha. Versi terbaru akan
                ditampilkan di halaman ini.
              </p>
            </div>

            <p className="rounded-xl bg-ink-50 px-4 py-3 text-xs text-neutral-500">
              Catatan: halaman ini adalah baseline dan bukan nasihat hukum. Sesuaikan dengan
              kebijakan resmi usaha sebelum publikasi.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
