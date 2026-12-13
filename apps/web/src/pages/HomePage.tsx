import { Link } from 'react-router-dom';
import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { PlaceholderVisual } from '../components/ui/PlaceholderVisual';
import { SectionHeading } from '../components/ui/SectionHeading';
import { site } from '../data/site';
import { useCatalog } from '../lib/catalog';
import { contentString, contentStringList, usePageContent } from '../lib/content';
import { getVideoEmbed, parseHeroFacts, parseHeroMedia } from '../lib/hero';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

const defaultHeroPills = [
  'Minimal order 100 pcs',
  'Sablon & bordir',
  'Ukuran S–XXXXL',
  'Warna custom',
];

export function HomePage() {
  usePageTitle('Beranda');
  const { gallery, categoryDetails } = useCatalog();
  const { whatsappLink, settings } = useSettings();
  const { sections } = usePageContent('home');

  const heroContent = sections.find((section) => section.sectionKey === 'hero')?.contentJson;
  const readyContent = sections.find((section) => section.sectionKey === 'readyStock')?.contentJson;

  const heroEyebrow = contentString(heroContent, 'eyebrow', 'Konveksi & Custom Apparel');
  const heroTitle = contentString(heroContent, 'title', site.tagline);
  const heroDescription = contentString(heroContent, 'description', site.description);
  const heroPills = contentStringList(heroContent, 'pills', defaultHeroPills).map((pill) =>
    /minimal order/i.test(pill) ? `Minimal order ${settings.minOrder} pcs` : pill,
  );
  const readyTitle = contentString(readyContent, 'title', 'Produk siap kirim');
  const readyDescription = contentString(
    readyContent,
    'description',
    'Produk ready stock dapat dibeli melalui marketplace. Stok ditandai tersedia atau habis.',
  );
  const galleryContent = sections.find((section) => section.sectionKey === 'gallery')?.contentJson;
  const galleryEyebrow = contentString(galleryContent, 'eyebrow', 'Galeri');
  const galleryTitle = contentString(galleryContent, 'title', 'Contoh hasil produksi');
  const galleryDescription = contentString(
    galleryContent,
    'description',
    'Foto asli hasil produksi akan ditampilkan setelah tersedia.',
  );
  const marqueeItems = gallery.length > 0 ? [...gallery, ...gallery] : [];
  const sizeRange =
    settings.sizes.length > 0
      ? `${settings.sizes[0]}–${settings.sizes[settings.sizes.length - 1]}`
      : 'S–XXXXL';
  const productionRange =
    settings.productionEstimates.length > 0
      ? `${Math.min(...settings.productionEstimates.map((item) => item.days))}–${Math.max(
          ...settings.productionEstimates.map((item) => item.days),
        )} hari kerja`
      : '5–14 hari kerja';
  const homeFacts = [
    { label: 'Minimal order', value: `${settings.minOrder} pcs` },
    { label: 'Estimasi produksi', value: productionRange },
    { label: 'Kategori produk', value: `${categoryDetails.length} kategori` },
    { label: 'Ukuran', value: sizeRange },
  ];
  const heroMedia = parseHeroMedia(heroContent);
  const contentFacts = parseHeroFacts(heroContent);
  const factsToShow = contentFacts.length > 0 ? contentFacts : homeFacts;
  const videoEmbed =
    heroMedia?.type === 'video' && heroMedia.videoUrl ? getVideoEmbed(heroMedia.videoUrl) : null;

  return (
    <>
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-40 h-[28rem] w-[28rem] rounded-full bg-brand-500/10 blur-3xl" />

        <Container className="relative grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-400">
              {heroEyebrow}
            </p>
            <h1 className="mt-5 text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              {heroTitle}
            </h1>

            <div className="mt-6 flex flex-wrap gap-2">
              {heroPills.map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-neutral-200"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                  {pill}
                </span>
              ))}
            </div>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-300">
              {heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink
                to={whatsappLink('Halo PIJAR KONVEKSI, saya ingin konsultasi pemesanan.')}
                size="lg"
              >
                Konsultasi via WhatsApp
              </ButtonLink>
              <ButtonLink to="/products" variant="outlineLight" size="lg">
                Lihat Katalog
              </ButtonLink>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {factsToShow.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs text-neutral-400">{fact.label}</dt>
                  <dd className="mt-1 text-lg font-bold text-white">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            {heroMedia?.type === 'video' && videoEmbed ? (
              videoEmbed.kind === 'iframe' ? (
                <iframe
                  src={videoEmbed.src}
                  title="Video produksi PIJAR KONVEKSI"
                  className="aspect-[4/5] w-full rounded-3xl border border-white/10 bg-black"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster={heroMedia.posterUrl}
                  className="aspect-[4/5] w-full rounded-3xl border border-white/10 object-cover"
                >
                  <source src={heroMedia.videoUrl} />
                </video>
              )
            ) : heroMedia?.type === 'image' && heroMedia.imageUrl ? (
              <img
                src={heroMedia.imageUrl}
                alt="Produksi PIJAR KONVEKSI"
                className="aspect-[4/5] w-full rounded-3xl border border-white/10 object-cover"
              />
            ) : (
              <PlaceholderVisual
                label="Foto atau video produksi"
                aspect="aspect-[4/5]"
                className="w-full rounded-3xl border border-white/10"
              />
            )}
            {heroMedia?.type !== 'video' ? (
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/10 bg-black/50 p-4 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-300">
                  Fokus kami
                </p>
                <p className="mt-1 text-sm text-neutral-200">
                  Kualitas, kenyamanan, dan kepuasan pelanggan.
                </p>
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      <section className="bg-ink-50 py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Layanan"
            title="Kategori produksi"
            description="Pilih kategori untuk melihat contoh produk dan detail spesifikasinya."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryDetails.map((category, index) => (
              <Link
                key={category.name}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="group rounded-3xl border border-neutral-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span
                    aria-hidden
                    className="text-neutral-300 transition group-hover:text-brand-500"
                  >
                    →
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold text-ink-900 group-hover:text-brand-700">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {category.description}
                </p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-neutral-200 bg-ink-900 py-16 text-white sm:py-20">
        <Container className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-400">
              Ready Stock
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">{readyTitle}</h2>
            <p className="mt-4 max-w-xl text-neutral-300">{readyDescription}</p>
          </div>
          <div className="flex md:justify-end">
            <ButtonLink to="/ready-stock" size="lg">
              Lihat Ready Stock
            </ButtonLink>
          </div>
        </Container>
      </section>

      <section className="border-y border-neutral-200 bg-white py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Spesifikasi"
            title="Bahan, ukuran, dan ketentuan"
            description="Detail berikut membantu Anda menyiapkan kebutuhan sebelum konsultasi."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl border border-neutral-200 bg-ink-50 p-6">
              <h3 className="text-lg font-bold text-ink-900">Bahan</h3>
              <ul className="mt-4 space-y-2 text-sm text-neutral-700">
                {settings.materials.map((material) => (
                  <li key={material} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    {material}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-ink-50 p-6">
              <h3 className="text-lg font-bold text-ink-900">Ukuran &amp; teknik</h3>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                Ukuran
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {settings.sizes.map((size) => (
                  <span
                    key={size}
                    className="rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs font-semibold text-neutral-700"
                  >
                    {size}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                Teknik
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {settings.techniques.map((technique) => (
                  <span
                    key={technique}
                    className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800"
                  >
                    {technique}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-sm text-neutral-600">
                Minimal order{' '}
                <span className="font-bold text-ink-900">{settings.minOrder} pcs</span>, warna
                custom.
              </p>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-ink-50 p-6">
              <h3 className="text-lg font-bold text-ink-900">Estimasi produksi</h3>
              <ul className="mt-4 space-y-2 text-sm text-neutral-700">
                {settings.productionEstimates.map((item) => (
                  <li key={item.category} className="flex items-center justify-between gap-3">
                    <span>{item.category}</span>
                    <span className="font-semibold text-ink-900">{item.days} hari kerja</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-neutral-500">
                Estimasi bersifat indikatif dan dikonfirmasi saat pemesanan.
              </p>
            </div>
          </div>

          {settings.sizeChartUrl ? (
            <div className="mt-8 rounded-3xl border border-neutral-200 bg-white p-4 sm:p-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-ink-900">Panduan ukuran</h3>
                  <p className="text-xs text-neutral-500">Panjang badan &amp; lengan per ukuran.</p>
                </div>
                <a
                  href={settings.sizeChartUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-brand-700 hover:text-brand-800"
                >
                  Buka gambar →
                </a>
              </div>
              <a href={settings.sizeChartUrl} target="_blank" rel="noreferrer">
                <img
                  src={settings.sizeChartUrl}
                  alt="Panduan ukuran pakaian"
                  className="mt-4 max-h-[520px] w-full rounded-xl border border-neutral-200 object-contain"
                  loading="lazy"
                />
              </a>
            </div>
          ) : null}
        </Container>
      </section>

      <section className="bg-ink-50 py-16 sm:py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow={galleryEyebrow}
              title={galleryTitle}
              description={galleryDescription}
            />
            <ButtonLink to="/gallery" variant="outline">
              Lihat Galeri
            </ButtonLink>
          </div>

          {marqueeItems.length > 0 ? (
            <div className="group relative mt-10 overflow-hidden">
              <div className="flex w-max animate-marquee gap-4 group-hover:[animation-play-state:paused]">
                {marqueeItems.map((item, index) => (
                  <div
                    key={`${item.title}-${index}`}
                    className="relative w-64 shrink-0 overflow-hidden rounded-3xl border border-neutral-200 bg-ink-950 shadow-lg shadow-black/20 sm:w-72"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="aspect-[4/5] w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <PlaceholderVisual label={item.title} aspect="aspect-[4/5]" />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pb-3 pt-14">
                      {item.clientName ? (
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-300">
                          {item.clientName}
                        </p>
                      ) : null}
                      <p className="mt-1 text-sm font-semibold text-white">{item.title}</p>
                      {item.category ? (
                        <p className="text-xs text-neutral-300">{item.category}</p>
                      ) : null}
                      {item.description ? (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-200">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-8 text-sm text-neutral-500">
              Galeri hasil produksi akan tampil di sini setelah admin menambahkan foto.
            </p>
          )}
        </Container>
      </section>

      <section className="bg-ink-50 pb-20">
        <Container>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 px-6 py-14 text-center shadow-xl sm:px-12">
            <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-black/10 blur-3xl" />
            <div className="relative mx-auto max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ink-950/70">
                Produksi apparel custom
              </p>
              <h2 className="mt-3 text-3xl font-black text-ink-950 sm:text-4xl">
                Mulai produksi apparel Anda hari ini
              </h2>
              <p className="mt-4 text-ink-950/80">
                Diskusikan kebutuhan seragam, kaos, jaket, kemeja, celana, atau trining Anda bersama
                kami.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink
                  to={whatsappLink('Halo PIJAR KONVEKSI, saya ingin memulai produksi.')}
                  variant="secondary"
                  size="lg"
                >
                  Konsultasi Sekarang
                </ButtonLink>
                <ButtonLink to="/products" variant="outline" size="lg">
                  Lihat Katalog
                </ButtonLink>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
