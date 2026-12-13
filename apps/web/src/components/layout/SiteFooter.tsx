import { Link } from 'react-router-dom';
import { useSettings } from '../../lib/settings';
import { Container } from '../ui/Container';

const quickLinks = [
  { to: '/about', label: 'Tentang' },
  { to: '/services', label: 'Layanan' },
  { to: '/products', label: 'Katalog' },
  { to: '/ready-stock', label: 'Ready Stock' },
  { to: '/gallery', label: 'Galeri' },
  { to: '/contact', label: 'Kontak' },
  { to: '/privacy', label: 'Privasi' },
];

export function SiteFooter() {
  const { settings, whatsappLink } = useSettings();

  return (
    <footer className="bg-ink-950 text-neutral-300">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-lg font-black text-white">{settings.businessName}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-400">
            {settings.aboutSummary}
          </p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-brand-400">
            Konveksi &amp; Custom Apparel
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Kontak</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                className="hover:text-white"
                href={whatsappLink('Halo PIJAR KONVEKSI, saya ingin bertanya.')}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp: {settings.whatsappDisplay}
              </a>
            </li>
            <li>
              <a
                className="hover:text-white"
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
              >
                Instagram: {settings.instagramHandle}
              </a>
            </li>
            <li>
              <a
                className="hover:text-white"
                href={settings.tiktokUrl}
                target="_blank"
                rel="noreferrer"
              >
                TikTok: {settings.tiktokHandle}
              </a>
            </li>
            <li>
              <a className="hover:text-white" href={`mailto:${settings.email}`}>
                {settings.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Alamat &amp; Jam</p>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400">{settings.address}</p>
          <p className="mt-2 text-sm text-neutral-400">{settings.operatingHours}</p>
          <p className="text-sm text-neutral-500">{settings.closedNote}</p>

          <nav className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Tautan footer">
            {quickLinks.map((link) => (
              <Link key={link.to} to={link.to} className="hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-4 text-xs text-neutral-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. Semua hak dilindungi.
          </p>
          <p>Desain masih tahap pengembangan.</p>
        </Container>
      </div>
    </footer>
  );
}
