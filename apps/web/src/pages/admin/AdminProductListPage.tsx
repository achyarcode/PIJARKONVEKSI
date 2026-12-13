import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { adminRequest } from '../../lib/admin-api';
import { usePageTitle } from '../../lib/usePageTitle';

type AdminProduct = {
  id: number;
  name: string;
  slug: string;
  saleMode: 'CUSTOM_ORDER' | 'READY_STOCK';
  stockStatus: 'AVAILABLE' | 'OUT_OF_STOCK';
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  updatedAt: string;
  category: { id: number; name: string };
};

const statusTone: Record<AdminProduct['status'], string> = {
  DRAFT: 'bg-neutral-100 text-neutral-700',
  PUBLISHED: 'bg-green-100 text-green-800',
  ARCHIVED: 'bg-red-100 text-red-700',
};

export function AdminProductListPage() {
  usePageTitle('Produk Admin');

  const { csrfToken } = useAuth();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const payload = await adminRequest<{ data: AdminProduct[] }>(
          '/api/admin/products?limit=100',
        );

        if (!cancelled) {
          setProducts(payload.data);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Gagal memuat produk.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleArchive(product: AdminProduct) {
    if (!window.confirm(`Arsipkan "${product.name}"?`)) {
      return;
    }

    try {
      await adminRequest<void>(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
        csrfToken,
      });
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal mengarsipkan produk.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">
            Admin
          </p>
          <h1 className="mt-2 text-2xl font-black text-ink-900 sm:text-3xl">Produk</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Kelola produk custom order dan ready stock.
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Tambah Produk
        </Link>
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {loading ? (
          <p className="px-5 py-8 text-sm text-neutral-500">Memuat produk…</p>
        ) : products.length === 0 ? (
          <p className="px-5 py-8 text-sm text-neutral-500">Belum ada produk.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-ink-900 text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produk</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 font-semibold">Tipe</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Diperbarui</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink-900">{product.name}</p>
                      <p className="text-xs text-neutral-500">/{product.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-neutral-700">{product.category.name}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-700">
                        {product.saleMode === 'READY_STOCK' ? 'Ready Stock' : 'Custom'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone[product.status]}`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">
                      {new Date(product.updatedAt).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleArchive(product)}
                          className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Arsipkan
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
