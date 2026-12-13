import { useEffect, useState, type FormEvent } from 'react';
import { adminRequest } from '../../lib/admin-api';
import { useAuth } from '../../lib/auth';
import { usePageTitle } from '../../lib/usePageTitle';

type AdminCategory = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  _count: { products: number };
};

type CategoryForm = {
  name: string;
  slug: string;
  description: string;
  sortOrder: string;
};

const emptyForm: CategoryForm = {
  name: '',
  slug: '',
  description: '',
  sortOrder: '0',
};

const inputClass =
  'mt-1 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';
const labelClass = 'block text-sm font-semibold text-neutral-700';

export function AdminCategoryListPage() {
  usePageTitle('Kategori Admin');

  const { csrfToken } = useAuth();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const payload = await adminRequest<{ data: AdminCategory[] }>('/api/admin/categories');

        if (!cancelled) {
          setCategories(payload.data);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Gagal memuat kategori.');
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

  function update<K extends keyof CategoryForm>(key: K, value: CategoryForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(category: AdminCategory) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      sortOrder: String(category.sortOrder),
    });
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      description: form.description,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      if (editingId) {
        await adminRequest(`/api/admin/categories/${editingId}`, {
          method: 'PATCH',
          body: payload,
          csrfToken,
        });
      } else {
        await adminRequest('/api/admin/categories', {
          method: 'POST',
          body: payload,
          csrfToken,
        });
      }

      resetForm();
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menyimpan kategori.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: AdminCategory) {
    if (category._count.products > 0) {
      setError('Kategori masih digunakan produk. Pindahkan atau hapus produk terlebih dahulu.');
      return;
    }

    if (!window.confirm(`Hapus kategori "${category.name}"?`)) {
      return;
    }

    try {
      await adminRequest<void>(`/api/admin/categories/${category.id}`, {
        method: 'DELETE',
        csrfToken,
      });

      if (editingId === category.id) {
        resetForm();
      }

      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menghapus kategori.');
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">Admin</p>
        <h1 className="mt-2 text-2xl font-black text-ink-900 sm:text-3xl">Kategori</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Kelola kategori produk. Kategori yang masih dipakai produk tidak dapat dihapus.
        </p>
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr] lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-neutral-200 bg-white p-5"
        >
          <h2 className="text-lg font-bold text-ink-900">
            {editingId ? 'Edit kategori' : 'Tambah kategori'}
          </h2>
          <div className="mt-4 space-y-4">
            <label className={labelClass}>
              Nama *
              <input
                required
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Slug (opsional)
              <input
                value={form.slug}
                onChange={(event) => update('slug', event.target.value)}
                placeholder="otomatis dari nama"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Deskripsi
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Urutan
              <input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(event) => update('sortOrder', event.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {saving ? 'Menyimpan…' : editingId ? 'Simpan Perubahan' : 'Tambah'}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
              >
                Batal
              </button>
            ) : null}
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          {loading ? (
            <p className="px-5 py-8 text-sm text-neutral-500">Memuat kategori…</p>
          ) : categories.length === 0 ? (
            <p className="px-5 py-8 text-sm text-neutral-500">Belum ada kategori.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-ink-900 text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Kategori</th>
                    <th className="px-4 py-3 font-semibold">Produk</th>
                    <th className="px-4 py-3 font-semibold">Urutan</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink-900">{category.name}</p>
                        <p className="text-xs text-neutral-500">/{category.slug}</p>
                        {category.description ? (
                          <p className="mt-1 max-w-xs text-xs text-neutral-500">
                            {category.description}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-neutral-700">{category._count.products}</td>
                      <td className="px-4 py-3 text-neutral-700">{category.sortOrder}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(category)}
                            className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(category)}
                            disabled={category._count.products > 0}
                            title={
                              category._count.products > 0
                                ? 'Tidak dapat dihapus: masih dipakai produk'
                                : 'Hapus kategori'
                            }
                            className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Hapus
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
    </div>
  );
}
