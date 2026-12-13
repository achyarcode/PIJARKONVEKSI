import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { PageHeader } from '../components/layout/PageHeader';
import { SectionHeading } from '../components/ui/SectionHeading';
import { services } from '../data/site';
import { contentString, contentStringList, usePageContent } from '../lib/content';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

export function ServicesPage() {
  usePageTitle('Layanan');
  const { whatsappLink, settings } = useSettings();
  const { sections } = usePageContent('services');
  const intro = sections.find((section) => section.sectionKey === 'intro')?.contentJson;
  const listContent = sections.find((section) => section.sectionKey === 'list')?.contentJson;
  const serviceItems = contentStringList(listContent, 'items', [...services]);
  const introTitle = contentString(intro, 'title', 'Solusi produksi apparel sesuai kebutuhan');
  const introDescription = contentString(
    intro,
    'description',
    'Dari seragam hingga pakaian komunitas dan produk fashion, kami melayani pesanan custom dengan bahan dan teknik yang dapat disesuaikan.',
  );

  return (
    <>
      <PageHeader
        eyebrow="Layanan"
        title={introTitle}
        description={introDescription}
      />

      <section className="bg-ink-50 py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Daftar layanan"
            title="Layanan yang tersedia"
            description="Sebutkan kebutuhan Anda saat konsultasi agar spesifikasi dan estimasi produksi lebih akurat."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {serviceItems.map((service, index) => (
              <div
                key={service}
                className="rounded-3xl border border-neutral-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-md"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 text-base font-bold text-ink-900">{service}</h3>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-neutral-200 bg-white py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Spesifikasi"
              title="Bahan, ukuran, dan teknik"
              description="Pilihan dapat menyesuaikan jenis produk dan kebutuhan Anda."
            />
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  Bahan
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-neutral-700">
                  {settings.materials.map((material) => (
                    <li key={material} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      {material}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  Ukuran
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {settings.sizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-full border border-neutral-300 bg-ink-50 px-3 py-1 text-xs font-semibold text-neutral-700"
                    >
                      {size}
                    </span>
                  ))}
                </div>

                <h3 className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  Teknik
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {settings.techniques.map((technique) => (
                    <span
                      key={technique}
                      className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800"
                    >
                      {technique}
                    </span>
                  ))}
                </div>

                <p className="mt-6 text-sm text-neutral-600">
                  Minimal order{' '}
                  <span className="font-bold text-ink-900">{settings.minOrder} pcs</span>, warna
                  custom.
                </p>
              </div>
            </div>

            {settings.sizeChartUrl ? (
              <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink-900">Panduan ukuran</h3>
                  <a
                    href={settings.sizeChartUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-brand-700 hover:text-brand-800"
                  >
                    Buka gambar →
                  </a>
                </div>
                <img
                  src={settings.sizeChartUrl}
                  alt="Panduan ukuran pakaian"
                  className="mt-3 max-h-80 w-full rounded-lg border border-neutral-200 object-contain"
                  loading="lazy"
                />
              </div>
            ) : null}
          </div>

          <div>
            <SectionHeading
              eyebrow="Estimasi"
              title="Waktu produksi"
              description="Estimasi dalam hari kerja dan dapat berubah sesuai spesifikasi serta antrean produksi."
            />
            <div className="mt-6 overflow-hidden rounded-3xl border border-neutral-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-ink-900 text-white">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Kategori</th>
                    <th className="px-5 py-3 text-right font-semibold">Estimasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 bg-white">
                  {settings.productionEstimates.map((item) => (
                    <tr key={item.category}>
                      <td className="px-5 py-3 text-neutral-700">{item.category}</td>
                      <td className="px-5 py-3 text-right font-semibold text-ink-900">
                        {item.days} hari kerja
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6">
              <ButtonLink
                to={whatsappLink('Halo PIJAR KONVEKSI, saya ingin konsultasi layanan.')}
                className="w-full"
              >
                Konsultasi Kebutuhan Anda
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
