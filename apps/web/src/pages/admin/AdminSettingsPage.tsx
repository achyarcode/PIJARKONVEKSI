import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { adminRequest, adminUpload } from '../../lib/admin-api';
import { useAuth } from '../../lib/auth';
import { usePageTitle } from '../../lib/usePageTitle';

const contactFields: { key: string; label: string; textarea?: boolean; type?: string }[] = [
  { key: 'business_name', label: 'Nama usaha' },
  { key: 'whatsapp_number', label: 'Nomor WhatsApp', type: 'tel' },
  { key: 'instagram_url', label: 'URL Instagram', type: 'url' },
  { key: 'tiktok_url', label: 'URL TikTok', type: 'url' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'address', label: 'Alamat', textarea: true },
  { key: 'operating_hours', label: 'Jam operasional' },
  { key: 'closed_note', label: 'Catatan hari libur' },
  { key: 'maps_query', label: 'Koordinat / query Google Maps' },
  { key: 'about_summary', label: 'Ringkasan About', textarea: true },
];

type EstimateRow = { category: string; days: string };

function parseEstimateRows(value: string): EstimateRow[] {
  if (!value) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(value);

    if (Array.isArray(parsed)) {
      const rows: EstimateRow[] = [];

      for (const item of parsed) {
        if (!item || typeof item !== 'object') {
          continue;
        }

        const category = (item as { category?: unknown }).category;
        const days = (item as { days?: unknown }).days;

        if (typeof category === 'string' && typeof days === 'number') {
          rows.push({ category, days: String(days) });
        }
      }

      return rows;
    }
  } catch {
    // Abaikan JSON tidak valid; admin dapat memperbaiki lewat form.
  }

  return [];
}

const inputClass =
  'mt-1 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';
const labelClass = 'block text-sm font-semibold text-neutral-700';

export function AdminSettingsPage() {
  usePageTitle('Pengaturan Admin');

  const { csrfToken } = useAuth();
  const [values, setValues] = useState<Record<string, string>>({});
  const [estimates, setEstimates] = useState<EstimateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingChart, setUploadingChart] = useState(false);
  const [chartError, setChartError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const payload = await adminRequest<{ data: Record<string, string> }>(
          '/api/admin/settings',
        );

        if (!cancelled) {
          setValues(payload.data);
          setEstimates(parseEstimateRows(payload.data.production_estimates ?? ''));
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Gagal memuat pengaturan.');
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
  }, []);

  function update(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function updateEstimate(index: number, key: keyof EstimateRow, value: string) {
    setEstimates((current) =>
      current.map((row, rowIndex) => (rowIndex === index ? { ...row, [key]: value } : row)),
    );
  }

  function addEstimate() {
    setEstimates((current) => [...current, { category: '', days: '7' }]);
  }

  function removeEstimate(index: number) {
    setEstimates((current) => current.filter((_, rowIndex) => rowIndex !== index));
  }

  async function handleChartUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setUploadingChart(true);
    setChartError(null);

    try {
      const result = await adminUpload(file, csrfToken);
      update('size_chart_url', result.url);
    } catch (caught) {
      setChartError(caught instanceof Error ? caught.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploadingChart(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const productionEstimates = estimates
      .map((row) => ({ category: row.category.trim(), days: Number(row.days) }))
      .filter(
        (row) => row.category.length > 0 && Number.isInteger(row.days) && row.days > 0,
      );

    try {
      const payload = await adminRequest<{ data: Record<string, string> }>('/api/admin/settings', {
        method: 'PATCH',
        body: {
          ...values,
          production_estimates: JSON.stringify(productionEstimates),
        },
        csrfToken,
      });

      setValues(payload.data);
      setEstimates(parseEstimateRows(payload.data.production_estimates ?? ''));
      setSuccess('Pengaturan tersimpan.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-neutral-500">Memuat pengaturan…</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">Admin</p>
        <h1 className="mt-2 text-2xl font-black text-ink-900 sm:text-3xl">Pengaturan</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Kelola kontak, profil usaha, dan spesifikasi produk yang tampil di situs.
        </p>
      </div>

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      {success ? (
        <p className="rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
          {success}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-bold text-ink-900">Kontak &amp; profil</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {contactFields.map((field) => (
              <label
                key={field.key}
                className={`${labelClass} ${field.textarea ? 'sm:col-span-2' : ''}`}
              >
                {field.label}
                {field.textarea ? (
                  <textarea
                    rows={3}
                    name={field.key}
                    value={values[field.key] ?? ''}
                    onChange={(event) => update(field.key, event.target.value)}
                    className={inputClass}
                  />
                ) : (
                  <input
                    type={field.type ?? 'text'}
                    name={field.key}
                    value={values[field.key] ?? ''}
                    onChange={(event) => update(field.key, event.target.value)}
                    className={inputClass}
                  />
                )}
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-bold text-ink-900">Spesifikasi produk</h2>
          <p className="mt-1 text-xs text-neutral-500">
            Satu item per baris. Data ini dipakai di beranda, halaman layanan, dan detail produk.
          </p>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <label className={labelClass}>
              Bahan
              <textarea
                rows={6}
                name="product_materials"
                value={values.product_materials ?? ''}
                onChange={(event) => update('product_materials', event.target.value)}
                placeholder={'Cotton Combed 30s\nCotton Combed 24s'}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Ukuran
              <textarea
                rows={6}
                name="product_sizes"
                value={values.product_sizes ?? ''}
                onChange={(event) => update('product_sizes', event.target.value)}
                placeholder={'S\nM\nL\nXL'}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Teknik
              <textarea
                rows={6}
                name="product_techniques"
                value={values.product_techniques ?? ''}
                onChange={(event) => update('product_techniques', event.target.value)}
                placeholder={'Sablon\nBordir'}
                className={inputClass}
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Minimal order (pcs)
              <input
                type="number"
                min={1}
                required
                name="min_order_qty"
                value={values.min_order_qty ?? ''}
                onChange={(event) => update('min_order_qty', event.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-ink-900">Estimasi produksi</h3>
              <button
                type="button"
                onClick={addEstimate}
                className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
              >
                Tambah baris
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {estimates.length === 0 ? (
                <p className="text-xs text-neutral-500">Belum ada estimasi.</p>
              ) : null}
              {estimates.map((row, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[2fr_1fr_auto]">
                  <input
                    value={row.category}
                    onChange={(event) => updateEstimate(index, 'category', event.target.value)}
                    placeholder="Kategori (mis. Seragam)"
                    className={inputClass}
                  />
                  <input
                    type="number"
                    min={1}
                    value={row.days}
                    onChange={(event) => updateEstimate(index, 'days', event.target.value)}
                    placeholder="Hari kerja"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => removeEstimate(index)}
                    className="self-start rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-neutral-200 pt-5">
            <h3 className="text-sm font-bold text-ink-900">Foto panduan ukuran</h3>
            <p className="mt-1 text-xs text-neutral-500">
              Gambar tabel ukuran (panjang badan/lengan). Bisa di-upload atau diganti kapan saja.
            </p>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Upload gambar
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleChartUpload}
                  disabled={uploadingChart}
                  className="mt-2 block w-full text-sm text-neutral-600"
                />
              </label>
              <label className={labelClass}>
                URL gambar
                <input
                  type="url"
                  name="size_chart_url"
                  value={values.size_chart_url ?? ''}
                  onChange={(event) => update('size_chart_url', event.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                />
              </label>
            </div>

            {uploadingChart ? (
              <p className="mt-2 text-xs text-neutral-500">Mengunggah…</p>
            ) : null}
            {chartError ? <p className="mt-2 text-xs text-red-600">{chartError}</p> : null}

            {values.size_chart_url ? (
              <div className="mt-3">
                <img
                  src={values.size_chart_url}
                  alt="Panduan ukuran"
                  className="max-h-80 rounded-xl border border-neutral-200 object-contain"
                />
                <button
                  type="button"
                  onClick={() => update('size_chart_url', '')}
                  className="mt-2 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  Hapus gambar
                </button>
              </div>
            ) : null}
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? 'Menyimpan…' : 'Simpan Pengaturan'}
        </button>
      </form>
    </div>
  );
}
