import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { adminRequest, adminUpload } from '../../lib/admin-api';
import { useAuth } from '../../lib/auth';
import { usePageTitle } from '../../lib/usePageTitle';

type AdminGalleryItem = {
  id: number;
  title: string | null;
  clientName: string | null;
  description: string | null;
  imageUrl: string;
  altText: string;
  productId: number | null;
  sortOrder: number;
  status: 'DRAFT' | 'PUBLISHED';
  product: { id: number; name: string; category: { name: string } } | null;
};

type ProductOption = { id: number; name: string };

type GalleryForm = {
  title: string;
  clientName: string;
  description: string;
  imageUrl: string;
  altText: string;
  productId: string;
  sortOrder: string;
  status: 'DRAFT' | 'PUBLISHED';
};

const emptyForm: GalleryForm = {
  title: '',
  clientName: '',
  description: '',
  imageUrl: '',
  altText: '',
  productId: '',
  sortOrder: '0',
  status: 'DRAFT',
};

const inputClass =
  'mt-1 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';
const labelClass = 'block text-sm font-semibold text-neutral-700';

export function AdminGalleryListPage() {
  usePageTitle('Galeri Admin');

  const { csrfToken } = useAuth();
  const [items, setItems] = useState<AdminGalleryItem[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<GalleryForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [galleryPayload, productPayload] = await Promise.all([
          adminRequest<{ data: AdminGalleryItem[] }>('/api/admin/gallery?limit=100'),
          adminRequest<{ data: ProductOption[] }>('/api/admin/products?limit=100'),
        ]);

        if (!cancelled) {
          setItems(galleryPayload.data);
          setProducts(productPayload.data);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Gagal memuat galeri.');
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

  function update<K extends keyof GalleryForm>(key: K, value: GalleryForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(item: AdminGalleryItem) {
    setEditingId(item.id);
    setForm({
      title: item.title ?? '',
      clientName: item.clientName ?? '',
      description: item.description ?? '',
      imageUrl: item.imageUrl,
      altText: item.altText,
      productId: item.productId ? String(item.productId) : '',
      sortOrder: String(item.sortOrder),
      status: item.status,
    });
    setError(null);
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const result = await adminUpload(file, csrfToken);
      update('imageUrl', result.url);
      if (!form.altText.trim()) {
        update('altText', form.title.trim() || 'Gambar galeri');
      }
    } catch (caught) {
      setUploadError(caught instanceof Error ? caught.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title,
      clientName: form.clientName,
      description: form.description,
      imageUrl: form.imageUrl,
      altText: form.altText,
      productId: form.productId ? Number(form.productId) : null,
      sortOrder: Number(form.sortOrder) || 0,
      status: form.status,
    };

    try {
      if (editingId) {
        await adminRequest(`/api/admin/gallery/${editingId}`, {
          method: 'PATCH',
          body: payload,
          csrfToken,
        });
      } else {
        await adminRequest('/api/admin/gallery', {
          method: 'POST',
          body: payload,
          csrfToken,
        });
      }

      resetForm();
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menyimpan item galeri.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: AdminGalleryItem) {
    if (!window.confirm(`Hapus item galeri "${item.title ?? item.imageUrl}"?`)) {
      return;
    }

    try {
      await adminRequest<void>(`/api/admin/gallery/${item.id}`, {
        method: 'DELETE',
        csrfToken,
      });

      if (editingId === item.id) {
        resetForm();
      }

      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menghapus item galeri.');
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">Admin</p>
        <h1 className="mt-2 text-2xl font-black text-ink-900 sm:text-3xl">Galeri</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Kelola foto hasil produksi. Gunakan URL gambar sampai fitur upload tersedia.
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
            {editingId ? 'Edit item galeri' : 'Tambah item galeri'}
          </h2>
          <div className="mt-4 space-y-4">
            <label className={labelClass}>
              Judul
              <input
                value={form.title}
                onChange={(event) => update('title', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Nama klien/instansi (opsional)
              <input
                value={form.clientName}
                onChange={(event) => update('clientName', event.target.value)}
                placeholder="mis. PT ABC / SMA Negeri 1"
                className={inputClass}
              />
            </label>
            <div className="rounded-xl border border-dashed border-neutral-300 bg-ink-50 p-4">
              <label className="block text-sm font-semibold text-neutral-700">
                Upload gambar (JPEG/PNG/WebP, maks. 5 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="mt-2 block w-full text-sm text-neutral-600"
                />
              </label>
              {uploading ? (
                <p className="mt-2 text-xs text-neutral-500">Mengunggah…</p>
              ) : null}
              {uploadError ? <p className="mt-2 text-xs text-red-600">{uploadError}</p> : null}
              {form.imageUrl ? (
                <img
                  src={form.imageUrl}
                  alt={form.altText || form.title}
                  className="mt-3 h-28 w-40 rounded-lg border border-neutral-200 object-cover"
                />
              ) : null}
            </div>
            <label className={labelClass}>
              URL gambar *
              <input
                required
                type="url"
                value={form.imageUrl}
                onChange={(event) => update('imageUrl', event.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Alt text *
              <input
                required
                value={form.altText}
                onChange={(event) => update('altText', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Produk terkait (opsional)
              <select
                value={form.productId}
                onChange={(event) => update('productId', event.target.value)}
                className={inputClass}
              >
                <option value="">Tidak ada</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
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
              <label className={labelClass}>
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    update('status', event.target.value as GalleryForm['status'])
                  }
                  className={inputClass}
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </label>
            </div>
            <label className={labelClass}>
              Deskripsi
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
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
            <p className="px-5 py-8 text-sm text-neutral-500">Memuat galeri…</p>
          ) : items.length === 0 ? (
            <p className="px-5 py-8 text-sm text-neutral-500">Belum ada item galeri.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-ink-900 text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Item</th>
                    <th className="px-4 py-3 font-semibold">Produk</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Urutan</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.imageUrl}
                            alt={item.altText}
                            className="h-12 w-16 rounded-lg object-cover"
                            loading="lazy"
                          />
                          <div>
                            <p className="font-semibold text-ink-900">
                              {item.title ?? 'Tanpa judul'}
                            </p>
                            {item.clientName ? (
                              <p className="text-xs font-semibold text-brand-700">
                                {item.clientName}
                              </p>
                            ) : null}
                            <p className="line-clamp-2 text-xs text-neutral-500">
                              {item.description ?? item.altText}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-neutral-700">
                        {item.product?.name ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            item.status === 'PUBLISHED'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-neutral-700">{item.sortOrder}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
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
