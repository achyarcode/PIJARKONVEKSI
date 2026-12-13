import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminRequest, adminUpload } from '../../lib/admin-api';
import { useAuth } from '../../lib/auth';
import { usePageTitle } from '../../lib/usePageTitle';

type AdminCategory = { id: number; name: string; slug: string };

type AdminProductDetail = {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string;
  saleMode: 'CUSTOM_ORDER' | 'READY_STOCK';
  stockStatus: 'AVAILABLE' | 'OUT_OF_STOCK';
  marketplaceName: string | null;
  marketplaceUrl: string | null;
  isFeatured: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  category: { id: number; name: string; slug: string };
  images: { imageUrl: string; altText: string | null }[];
  specifications: { label: string; value: string }[];
};

type SpecificationRow = { label: string; value: string };

type ProductForm = {
  name: string;
  slug: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  saleMode: 'CUSTOM_ORDER' | 'READY_STOCK';
  stockStatus: 'AVAILABLE' | 'OUT_OF_STOCK';
  marketplaceName: string;
  marketplaceUrl: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  isFeatured: boolean;
  imageUrl: string;
  imageAlt: string;
  specifications: SpecificationRow[];
};

const emptyForm: ProductForm = {
  name: '',
  slug: '',
  categoryId: '',
  shortDescription: '',
  description: '',
  saleMode: 'CUSTOM_ORDER',
  stockStatus: 'AVAILABLE',
  marketplaceName: '',
  marketplaceUrl: '',
  status: 'DRAFT',
  isFeatured: false,
  imageUrl: '',
  imageAlt: '',
  specifications: [{ label: 'Bahan', value: '' }],
};

const inputClass =
  'mt-1 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';
const labelClass = 'block text-sm font-semibold text-neutral-700';

export function AdminProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  usePageTitle(isEdit ? 'Edit Produk' : 'Tambah Produk');

  const { csrfToken } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const categoryPayload = await adminRequest<{ data: AdminCategory[] }>(
          '/api/admin/categories',
        );

        if (cancelled) {
          return;
        }

        setCategories(categoryPayload.data);
        setForm((current) => ({
          ...current,
          categoryId: current.categoryId || String(categoryPayload.data[0]?.id ?? ''),
        }));

        if (isEdit && id) {
          const productPayload = await adminRequest<{ data: AdminProductDetail }>(
            `/api/admin/products/${id}`,
          );

          if (cancelled) {
            return;
          }

          const product = productPayload.data;
          setForm({
            name: product.name,
            slug: product.slug,
            categoryId: String(product.category.id),
            shortDescription: product.shortDescription ?? '',
            description: product.description,
            saleMode: product.saleMode,
            stockStatus: product.stockStatus,
            marketplaceName: product.marketplaceName ?? '',
            marketplaceUrl: product.marketplaceUrl ?? '',
            status: product.status,
            isFeatured: product.isFeatured,
            imageUrl: product.images[0]?.imageUrl ?? '',
            imageAlt: product.images[0]?.altText ?? '',
            specifications:
              product.specifications.length > 0
                ? product.specifications.map((specification) => ({
                    label: specification.label,
                    value: specification.value,
                  }))
                : [{ label: '', value: '' }],
          });
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Gagal memuat data.');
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
  }, [id, isEdit]);

  function update<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateSpecification(index: number, key: 'label' | 'value', value: string) {
    setForm((current) => ({
      ...current,
      specifications: current.specifications.map((specification, specIndex) =>
        specIndex === index ? { ...specification, [key]: value } : specification,
      ),
    }));
  }

  function addSpecification() {
    setForm((current) => ({
      ...current,
      specifications: [...current.specifications, { label: '', value: '' }],
    }));
  }

  function removeSpecification(index: number) {
    setForm((current) => ({
      ...current,
      specifications: current.specifications.filter((_, specIndex) => specIndex !== index),
    }));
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
      if (!form.imageAlt.trim()) {
        update('imageAlt', form.name.trim() || 'Gambar produk');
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
      name: form.name,
      slug: form.slug || undefined,
      categoryId: Number(form.categoryId),
      shortDescription: form.shortDescription,
      description: form.description,
      saleMode: form.saleMode,
      stockStatus: form.stockStatus,
      marketplaceName: form.marketplaceName,
      marketplaceUrl: form.marketplaceUrl,
      status: form.status,
      isFeatured: form.isFeatured,
      specifications: form.specifications
        .filter((specification) => specification.label.trim() && specification.value.trim())
        .map((specification, index) => ({
          label: specification.label.trim(),
          value: specification.value.trim(),
          sortOrder: index,
        })),
      images: form.imageUrl.trim()
        ? [
            {
              imageUrl: form.imageUrl.trim(),
              altText: form.imageAlt.trim() || undefined,
              isPrimary: true,
              sortOrder: 0,
            },
          ]
        : [],
    };

    try {
      if (isEdit && id) {
        await adminRequest(`/api/admin/products/${id}`, {
          method: 'PATCH',
          body: payload,
          csrfToken,
        });
      } else {
        await adminRequest('/api/admin/products', {
          method: 'POST',
          body: payload,
          csrfToken,
        });
      }

      navigate('/admin/products');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-neutral-500">Memuat data produk…</p>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">
            Admin
          </p>
          <h1 className="mt-2 text-2xl font-black text-ink-900 sm:text-3xl">
            {isEdit ? 'Edit Produk' : 'Tambah Produk'}
          </h1>
        </div>
        <Link
          to="/admin/products"
          className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
        >
          Kembali
        </Link>
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <form className="space-y-6" onSubmit={handleSubmit}>
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-bold text-ink-900">Informasi produk</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Nama produk *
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
              Kategori *
              <select
                required
                value={form.categoryId}
                onChange={(event) => update('categoryId', event.target.value)}
                className={inputClass}
              >
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Status
              <select
                value={form.status}
                onChange={(event) =>
                  update('status', event.target.value as ProductForm['status'])
                }
                className={inputClass}
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Deskripsi singkat
              <input
                value={form.shortDescription}
                onChange={(event) => update('shortDescription', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Deskripsi lengkap *
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm font-semibold text-neutral-700">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(event) => update('isFeatured', event.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
            />
            Tampilkan sebagai produk unggulan
          </label>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-bold text-ink-900">Tipe penjualan</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Tipe
              <select
                value={form.saleMode}
                onChange={(event) =>
                  update('saleMode', event.target.value as ProductForm['saleMode'])
                }
                className={inputClass}
              >
                <option value="CUSTOM_ORDER">Custom Order (WhatsApp)</option>
                <option value="READY_STOCK">Ready Stock (Marketplace)</option>
              </select>
            </label>
          </div>

          {form.saleMode === 'READY_STOCK' ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Status stok
                <select
                  value={form.stockStatus}
                  onChange={(event) =>
                    update('stockStatus', event.target.value as ProductForm['stockStatus'])
                  }
                  className={inputClass}
                >
                  <option value="AVAILABLE">Tersedia</option>
                  <option value="OUT_OF_STOCK">Habis</option>
                </select>
              </label>
              <label className={labelClass}>
                Nama marketplace
                <input
                  value={form.marketplaceName}
                  onChange={(event) => update('marketplaceName', event.target.value)}
                  placeholder="Shopee / Tokopedia / TikTok Shop"
                  className={inputClass}
                />
              </label>
              <label className={`${labelClass} sm:col-span-2`}>
                URL produk marketplace
                <input
                  type="url"
                  value={form.marketplaceUrl}
                  onChange={(event) => update('marketplaceUrl', event.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                />
              </label>
              <p className="text-xs text-neutral-500 sm:col-span-2">
                URL marketplace wajib diisi jika produk dipublikasikan.
              </p>
            </div>
          ) : null}
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-ink-900">Spesifikasi</h2>
            <button
              type="button"
              onClick={addSpecification}
              className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
            >
              Tambah baris
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {form.specifications.map((specification, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                <input
                  value={specification.label}
                  onChange={(event) => updateSpecification(index, 'label', event.target.value)}
                  placeholder="Label (mis. Bahan)"
                  className={inputClass}
                />
                <input
                  value={specification.value}
                  onChange={(event) => updateSpecification(index, 'value', event.target.value)}
                  placeholder="Nilai"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => removeSpecification(index)}
                  className="self-start rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-bold text-ink-900">Gambar utama</h2>
          <p className="mt-1 text-xs text-neutral-500">
            Upload file (JPEG/PNG/WebP, maks. 5 MB) atau tempel URL gambar.
          </p>

          <div className="mt-4 rounded-xl border border-dashed border-neutral-300 bg-ink-50 p-4">
            <label className="block text-sm font-semibold text-neutral-700">
              Upload gambar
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
                alt={form.imageAlt || form.name}
                className="mt-3 h-32 w-full max-w-xs rounded-lg border border-neutral-200 object-cover"
              />
            ) : null}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              URL gambar
              <input
                type="url"
                value={form.imageUrl}
                onChange={(event) => update('imageUrl', event.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Alt text
              <input
                value={form.imageAlt}
                onChange={(event) => update('imageAlt', event.target.value)}
                className={inputClass}
              />
            </label>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? 'Menyimpan…' : isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}
          </button>
          <Link
            to="/admin/products"
            className="rounded-full border border-neutral-300 px-6 py-3 text-sm font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}
