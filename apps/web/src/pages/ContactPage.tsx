import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { PageHeader } from '../components/layout/PageHeader';
import { contentString, usePageContent } from '../lib/content';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

export function ContactPage() {
  usePageTitle('Kontak');

  const { settings, whatsappLink } = useSettings();
  const mapQuery = settings.mapsQuery || settings.address;
  const { sections } = usePageContent('contact');
  const intro = sections.find((section) => section.sectionKey === 'intro')?.contentJson;
  const introTitle = contentString(intro, 'title', 'Hubungi PIJAR KONVEKSI');
  const introDescription = contentString(
    intro,
    'description',
    'Konsultasikan kebutuhan seragam, kaos, jaket, kemeja, celana, atau trining Anda.',
  );

  const contacts = [
    {
      label: 'WhatsApp',
      value: settings.whatsappDisplay,
      hint: 'Konsultasi dan pemesanan',
      href: whatsappLink('Halo PIJAR KONVEKSI, saya ingin konsultasi pemesanan.'),
      external: true,
    },
    {
      label: 'Email',
      value: settings.email,
      hint: 'Pertanyaan umum',
      href: `mailto:${settings.email}`,
      external: false,
    },
    {
      label: 'Instagram',
      value: settings.instagramHandle,
      hint: 'Aktivitas dan hasil produksi',
      href: settings.instagramUrl,
      external: true,
    },
    {
      label: 'TikTok',
      value: settings.tiktokHandle,
      hint: 'Aktivitas dan hasil produksi',
      href: settings.tiktokUrl,
      external: true,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Kontak"
        title={introTitle}
        description={introDescription}
      />

      <section className="bg-ink-50 py-12 sm:py-16">
        <Container className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              {contacts.map((contact) => (
                <a
                  key={contact.label}
                  href={contact.href}
                  target={contact.external ? '_blank' : undefined}
                  rel={contact.external ? 'noreferrer' : undefined}
                  className="rounded-3xl border border-neutral-200 bg-white p-5 transition hover:border-brand-300 hover:shadow-md"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                    {contact.label}
                  </p>
                  <p className="mt-2 break-all text-base font-bold text-ink-900">{contact.value}</p>
                  <p className="mt-1 text-xs text-neutral-500">{contact.hint}</p>
                </a>
              ))}
            </div>

            <div className="mt-6 rounded-3xl border border-neutral-200 bg-white p-6">
              <h2 className="text-lg font-bold text-ink-900">Alamat &amp; jam operasional</h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-700">{settings.address}</p>
              <p className="mt-2 text-sm text-neutral-700">{settings.operatingHours}</p>
              <p className="text-sm text-neutral-500">{settings.closedNote}</p>
              <ButtonLink
                to={whatsappLink('Halo PIJAR KONVEKSI, saya ingin konsultasi pemesanan.')}
                className="mt-5 w-full"
              >
                Konsultasi via WhatsApp
              </ButtonLink>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <iframe
              title="Lokasi PIJAR KONVEKSI"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
              className="h-80 w-full flex-1 rounded-3xl border border-neutral-200 lg:h-auto"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              Buka lokasi di Google Maps →
            </a>
          </div>
        </Container>
      </section>
    </>
  );
}
