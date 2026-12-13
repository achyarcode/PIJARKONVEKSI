import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSettings } from '../../lib/settings';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';

const navItems = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/about', label: 'Tentang' },
  { to: '/services', label: 'Layanan' },
  { to: '/products', label: 'Katalog' },
  { to: '/ready-stock', label: 'Ready Stock' },
  { to: '/gallery', label: 'Galeri' },
  { to: '/contact', label: 'Kontak' },
];

const waMessage = 'Halo PIJAR KONVEKSI, saya ingin bertanya tentang pemesanan.';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { whatsappLink } = useSettings();

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200/70 bg-ink-50/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="text-base font-black tracking-tight sm:text-lg"
          onClick={() => setOpen(false)}
        >
          <span className="text-ink-900">PIJAR</span> <span className="text-brand-600">KONVEKSI</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-ink-900 text-white'
                    : 'text-neutral-600 hover:bg-neutral-200/70 hover:text-ink-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <ButtonLink to={whatsappLink(waMessage)} size="sm">
            Konsultasi
          </ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full border border-neutral-300 p-2 text-ink-900 md:hidden"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </Container>

      {open ? (
        <div id="menu-mobile" className="border-t border-neutral-200 bg-ink-50 md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-semibold ${
                    isActive
                      ? 'bg-ink-900 text-white'
                      : 'text-neutral-700 hover:bg-neutral-200/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <ButtonLink to={whatsappLink(waMessage)} size="sm" className="mt-2 w-full">
              Konsultasi via WhatsApp
            </ButtonLink>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
