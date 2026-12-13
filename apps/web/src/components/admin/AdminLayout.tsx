import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

const navItems = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Produk' },
  { to: '/admin/categories', label: 'Kategori' },
  { to: '/admin/gallery', label: 'Galeri' },
  { to: '/admin/content', label: 'Konten' },
  { to: '/admin/settings', label: 'Pengaturan' },
  { to: '/admin/users', label: 'Akun Admin' },
];

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-neutral-100 lg:flex">
      <aside className="bg-ink-950 text-neutral-300 lg:w-64 lg:shrink-0">
        <div className="px-5 py-5 text-lg font-black text-white">
          PIJAR <span className="text-brand-400">ADMIN</span>
        </div>
        <nav
          className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible"
          aria-label="Navigasi admin"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-brand-500 text-ink-950'
                    : 'hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4 py-3 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
              Admin
            </p>
            <p className="text-sm font-bold text-ink-900">{admin?.name ?? 'Admin'}</p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="text-sm font-semibold text-neutral-600 hover:text-brand-700"
            >
              Lihat situs
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
