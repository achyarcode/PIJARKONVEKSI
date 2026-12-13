import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { usePageTitle } from '../../lib/usePageTitle';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

type DashboardStats = {
  products: number;
  published: number;
  readyStock: number;
  custom: number;
  categories: number;
  gallery: number;
  contents: number;
  settings: number;
};

const statCards: { key: keyof DashboardStats; label: string }[] = [
  { key: 'products', label: 'Total produk' },
  { key: 'published', label: 'Published' },
  { key: 'custom', label: 'Custom order' },
  { key: 'readyStock', label: 'Ready stock' },
  { key: 'categories', label: 'Kategori' },
  { key: 'gallery', label: 'Item galeri' },
  { key: 'contents', label: 'Konten halaman' },
  { key: 'settings', label: 'Pengaturan' },
];

export function AdminDashboardPage() {
  usePageTitle('Dashboard Admin');

  const { admin } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/dashboard`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Gagal memuat dashboard.');
        }

        const payload = (await response.json()) as { data: DashboardStats };

        if (!cancelled) {
          setStats(payload.data);
        }
      } catch {
        if (!cancelled) {
          setError('Gagal memuat dashboard. Coba login ulang.');
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">
          Dashboard
        </p>
        <h1 className="mt-2 text-2xl font-black text-ink-900 sm:text-3xl">
          Selamat datang{admin ? `, ${admin.name}` : ''}
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Ringkasan data website PIJAR KONVEKSI.
        </p>
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div key={card.key} className="rounded-2xl border border-neutral-200 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-black text-ink-900">
              {stats ? stats[card.key] : '—'}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="text-lg font-bold text-ink-900">Akses cepat</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Modul pengelolaan akan tersedia bertahap. Dashboard dan autentikasi sudah aktif.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/admin/products"
            className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
          >
            Produk
          </Link>
          <Link
            to="/admin/content"
            className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
          >
            Konten
          </Link>
          <Link
            to="/admin/settings"
            className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
          >
            Pengaturan
          </Link>
          <Link
            to="/"
            className="rounded-full bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            Lihat situs
          </Link>
        </div>
      </div>
    </div>
  );
}
