import { ButtonLink } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { PageHeader } from '../components/layout/PageHeader';
import { aboutLead, aboutParagraphs, commitments } from '../data/site';
import { contentString, usePageContent } from '../lib/content';
import { useSettings } from '../lib/settings';
import { usePageTitle } from '../lib/usePageTitle';

export function AboutPage() {
  usePageTitle('Tentang');
  const { settings, whatsappLink } = useSettings();
  const { sections } = usePageContent('about');
  const intro = sections.find((section) => section.sectionKey === 'intro')?.contentJson;
  const aboutTitle = contentString(intro, 'title', aboutLead);
  const aboutDescription = contentString(intro, 'description', aboutParagraphs.join('\n\n'));
  const paragraphs = aboutDescription
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <>
      <PageHeader
        eyebrow="Tentang Kami"
        title={aboutTitle}
        description="Kenali PIJAR KONVEKSI dan cara kami membantu kebutuhan pakaian Anda."
      />

      <section className="bg-ink-50 py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div>
            <h2 className="text-2xl font-black text-ink-900 sm:text-3xl">Deskripsi usaha</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-neutral-700">
              {(paragraphs.length > 0 ? paragraphs : aboutParagraphs).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {commitments.map((commitment) => (
                <div
                  key={commitment.title}
                  className="rounded-3xl border border-neutral-200 bg-white p-5"
                >
                  <h3 className="text-base font-bold text-ink-900">{commitment.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {commitment.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <aside className="rounded-3xl border border-neutral-200 bg-white p-6">
            <h2 className="text-lg font-bold text-ink-900">Lokasi &amp; jam operasional</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  Alamat
                </dt>
                <dd className="mt-1 text-neutral-700">{settings.address}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  Jam operasional
                </dt>
                <dd className="mt-1 text-neutral-700">{settings.operatingHours}</dd>
                <dd className="text-neutral-500">{settings.closedNote}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  Kontak
                </dt>
                <dd className="mt-1 text-neutral-700">WhatsApp: {settings.whatsappDisplay}</dd>
                <dd className="text-neutral-700">Email: {settings.email}</dd>
              </div>
            </dl>
            <div className="mt-6">
              <ButtonLink
                to={whatsappLink('Halo PIJAR KONVEKSI, saya ingin bertanya tentang layanan.')}
                className="w-full"
              >
                Hubungi via WhatsApp
              </ButtonLink>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
