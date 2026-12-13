import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  getSectionDefinition,
  pageKeys,
  sectionCatalog,
  type SectionDefinition,
} from '../../lib/content-sections';
import { adminRequest, adminUpload } from '../../lib/admin-api';
import { useAuth } from '../../lib/auth';
import { usePageTitle } from '../../lib/usePageTitle';

type ContentSection = {
  id: number;
  pageKey: string;
  sectionKey: string;
  contentJson: unknown;
  sortOrder: number;
  isVisible: boolean;
  updatedAt: string;
};

type ContentForm = {
  pageKey: string;
  sectionKey: string;
  sortOrder: string;
  isVisible: boolean;
  eyebrow: string;
  title: string;
  description: string;
  pills: string;
  facts: { label: string; value: string }[];
  mediaType: 'image' | 'video';
  mediaUrl: string;
  videoUrl: string;
  posterUrl: string;
  listItems: string;
  primaryLabel: string;
  primaryUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  jsonText: string;
};

const CUSTOM_OPTION = '__custom__';

function emptyForm(pageKey = 'home'): ContentForm {
  return {
    pageKey,
    sectionKey: '',
    sortOrder: '0',
    isVisible: true,
    eyebrow: '',
    title: '',
    description: '',
    pills: '',
    facts: [],
    mediaType: 'image',
    mediaUrl: '',
    videoUrl: '',
    posterUrl: '',
    listItems: '',
    primaryLabel: '',
    primaryUrl: '',
    secondaryLabel: '',
    secondaryUrl: '',
    ctaLabel: '',
    ctaUrl: '',
    jsonText: '{\n  "title": "Judul",\n  "description": "Deskripsi"\n}',
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function readString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === 'string' ? value : '';
}

function readCta(record: Record<string, unknown>, key: string): { label: string; url: string } {
  const cta = asRecord(record[key]);
  return { label: readString(cta, 'label'), url: readString(cta, 'url') };
}

function readPills(record: Record<string, unknown>): string {
  const value = record.pills;
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string').join(', ')
    : '';
}

function formFromContent(
  content: unknown,
  pageKey: string,
  sectionKey: string,
  sortOrder: number,
  isVisible: boolean,
): ContentForm {
  const record = asRecord(content);
  const primary = readCta(record, 'primaryCta');
  const secondary = readCta(record, 'secondaryCta');
  const rawFacts = record.facts;
  const facts = Array.isArray(rawFacts)
    ? rawFacts
        .map((item) => {
          if (!item || typeof item !== 'object') {
            return null;
          }
          const label = (item as { label?: unknown }).label;
          const value = (item as { value?: unknown }).value;
          return typeof label === 'string' && typeof value === 'string'
            ? { label, value }
            : null;
        })
        .filter((item): item is { label: string; value: string } => Boolean(item))
    : [];
  const rawItems = record.items;
  const listItems = Array.isArray(rawItems)
    ? rawItems.filter((item): item is string => typeof item === 'string').join('\n')
    : '';
  const media = asRecord(record.media);
  const mediaType: 'image' | 'video' = media.type === 'video' ? 'video' : 'image';

  return {
    pageKey,
    sectionKey,
    sortOrder: String(sortOrder),
    isVisible,
    eyebrow: readString(record, 'eyebrow'),
    title: readString(record, 'title'),
    description: readString(record, 'description'),
    pills: readPills(record),
    facts,
    mediaType,
    mediaUrl: readString(media, 'imageUrl'),
    videoUrl: readString(media, 'videoUrl'),
    posterUrl: readString(media, 'posterUrl'),
    listItems,
    primaryLabel: primary.label,
    primaryUrl: primary.url,
    secondaryLabel: secondary.label,
    secondaryUrl: secondary.url,
    ctaLabel: readString(record, 'ctaLabel'),
    ctaUrl: readString(record, 'ctaUrl'),
    jsonText: JSON.stringify(content ?? {}, null, 2),
  };
}

const inputClass =
  'mt-1 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';
const labelClass = 'block text-sm font-semibold text-neutral-700';

export function AdminContentPage() {
  usePageTitle('Konten Admin');

  const { csrfToken } = useAuth();
  const [sections, setSections] = useState<ContentSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedPage, setSelectedPage] = useState('home');
  const [selectedKey, setSelectedKey] = useState('hero');
  const [form, setForm] = useState<ContentForm>(
    formFromContent(
      sectionCatalog[0]?.defaultContent ?? {},
      'home',
      'hero',
      0,
      true,
    ),
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const payload = await adminRequest<{ data: ContentSection[] }>('/api/admin/content');

        if (!cancelled) {
          setSections(payload.data);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Gagal memuat konten.');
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

  const mode = getSectionDefinition(form.pageKey, form.sectionKey)?.form ?? 'json';
  const pageSections = sections.filter((section) => section.pageKey === selectedPage);
  const pageDefinitions = sectionCatalog.filter((definition) => definition.pageKey === selectedPage);
  const customSections = pageSections.filter(
    (section) => !getSectionDefinition(section.pageKey, section.sectionKey),
  );

  function applyDefinition(definition: SectionDefinition, allSections: ContentSection[]) {
    const existing = allSections.find(
      (section) =>
        section.pageKey === definition.pageKey && section.sectionKey === definition.sectionKey,
    );

    setSelectedPage(definition.pageKey);
    setSelectedKey(definition.sectionKey);
    setSuccess(null);
    setError(null);

    if (existing) {
      setEditingId(existing.id);
      setForm(
        formFromContent(
          existing.contentJson,
          existing.pageKey,
          existing.sectionKey,
          existing.sortOrder,
          existing.isVisible,
        ),
      );
    } else {
      setEditingId(null);
      setForm(
        formFromContent(definition.defaultContent, definition.pageKey, definition.sectionKey, 0, true),
      );
    }
  }

  function applyExistingSection(section: ContentSection) {
    const definition = getSectionDefinition(section.pageKey, section.sectionKey);

    if (definition) {
      applyDefinition(definition, sections);
      return;
    }

    setSelectedPage(section.pageKey);
    setSelectedKey(`id:${section.id}`);
    setEditingId(section.id);
    setForm(
      formFromContent(
        section.contentJson,
        section.pageKey,
        section.sectionKey,
        section.sortOrder,
        section.isVisible,
      ),
    );
    setError(null);
    setSuccess(null);
  }

  function startCustomSection() {
    setSelectedKey(CUSTOM_OPTION);
    setEditingId(null);
    setForm(emptyForm(selectedPage));
    setError(null);
    setSuccess(null);
  }

  function selectPage(page: string) {
    setSelectedPage(page);
    setSelectedKey('');
    setEditingId(null);
    setError(null);
    setSuccess(null);
    const firstDefinition = sectionCatalog.find((definition) => definition.pageKey === page);
    if (firstDefinition) {
      applyDefinition(firstDefinition, sections);
    } else {
      setForm(emptyForm(page));
    }
  }

  function handleSectionChange(value: string) {
    if (value === CUSTOM_OPTION) {
      startCustomSection();
      return;
    }

    if (value.startsWith('id:')) {
      const id = Number(value.slice(3));
      const section = sections.find((item) => item.id === id);
      if (section) {
        applyExistingSection(section);
      }
      return;
    }

    const definition = pageDefinitions.find((item) => item.sectionKey === value);
    if (definition) {
      applyDefinition(definition, sections);
    }
  }

  function update<K extends keyof ContentForm>(key: K, value: ContentForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateFact(index: number, key: 'label' | 'value', value: string) {
    setForm((current) => ({
      ...current,
      facts: current.facts.map((fact, factIndex) =>
        factIndex === index ? { ...fact, [key]: value } : fact,
      ),
    }));
  }

  function addFact() {
    setForm((current) => ({
      ...current,
      facts: [...current.facts, { label: '', value: '' }],
    }));
  }

  function removeFact(index: number) {
    setForm((current) => ({
      ...current,
      facts: current.facts.filter((_, factIndex) => factIndex !== index),
    }));
  }

  async function handleMediaUpload(
    event: ChangeEvent<HTMLInputElement>,
    target: 'mediaUrl' | 'posterUrl',
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setUploadingMedia(true);
    setMediaError(null);

    try {
      const result = await adminUpload(file, csrfToken);
      update(target, result.url);
    } catch (caught) {
      setMediaError(caught instanceof Error ? caught.message : 'Gagal mengunggah media.');
    } finally {
      setUploadingMedia(false);
    }
  }

  function buildContent(): unknown {
    if (mode === 'hero') {
      const facts = form.facts
        .map((fact) => ({ label: fact.label.trim(), value: fact.value.trim() }))
        .filter((fact) => fact.label.length > 0 && fact.value.length > 0);

      return {
        eyebrow: form.eyebrow,
        title: form.title,
        description: form.description,
        pills: form.pills
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        ...(facts.length > 0 ? { facts } : {}),
        media: {
          type: form.mediaType,
          ...(form.mediaType === 'image' && form.mediaUrl ? { imageUrl: form.mediaUrl } : {}),
          ...(form.mediaType === 'video' && form.videoUrl ? { videoUrl: form.videoUrl } : {}),
          ...(form.mediaType === 'video' && form.posterUrl ? { posterUrl: form.posterUrl } : {}),
        },
        primaryCta: { label: form.primaryLabel, url: form.primaryUrl },
        secondaryCta: { label: form.secondaryLabel, url: form.secondaryUrl },
      };
    }

    if (mode === 'readyStock') {
      return {
        eyebrow: form.eyebrow,
        title: form.title,
        description: form.description,
        ctaLabel: form.ctaLabel,
        ctaUrl: form.ctaUrl,
      };
    }

    if (mode === 'gallery') {
      return {
        eyebrow: form.eyebrow,
        title: form.title,
        description: form.description,
      };
    }

    if (mode === 'intro') {
      return {
        title: form.title,
        description: form.description,
      };
    }

    if (mode === 'list') {
      return {
        items: form.listItems
          .split(/\r?\n|,/)
          .map((item) => item.trim())
          .filter(Boolean),
      };
    }

    return JSON.parse(form.jsonText) as unknown;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    if (!form.pageKey.trim() || !form.sectionKey.trim()) {
      setError('Page key dan section key wajib diisi.');
      setSaving(false);
      return;
    }

    let contentJson: unknown;

    try {
      contentJson = buildContent();
    } catch {
      setError('JSON tidak valid. Periksa format konten pada mode lanjutan.');
      setSaving(false);
      return;
    }

    const payload = {
      pageKey: form.pageKey,
      sectionKey: form.sectionKey,
      contentJson,
      sortOrder: Number(form.sortOrder) || 0,
      isVisible: form.isVisible,
    };

    try {
      if (editingId) {
        const result = await adminRequest<{ data: ContentSection }>(
          `/api/admin/content/${editingId}`,
          {
            method: 'PATCH',
            body: {
              contentJson,
              sortOrder: payload.sortOrder,
              isVisible: payload.isVisible,
            },
            csrfToken,
          },
        );
        setEditingId(result.data.id);
        setSuccess('Konten berhasil diperbarui.');
      } else {
        const result = await adminRequest<{ data: ContentSection }>('/api/admin/content', {
          method: 'POST',
          body: payload,
          csrfToken,
        });
        setEditingId(result.data.id);
        setSuccess('Section berhasil dibuat.');
      }

      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menyimpan konten.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(section: ContentSection) {
    try {
      await adminRequest(`/api/admin/content/${section.id}`, {
        method: 'PATCH',
        body: { isVisible: !section.isVisible },
        csrfToken,
      });
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal mengubah visibilitas.');
    }
  }

  async function handleDelete(section: ContentSection) {
    if (!window.confirm(`Hapus section "${section.sectionKey}"?`)) {
      return;
    }

    try {
      await adminRequest<void>(`/api/admin/content/${section.id}`, {
        method: 'DELETE',
        csrfToken,
      });

      if (editingId === section.id) {
        setEditingId(null);
        setForm(emptyForm(section.pageKey));
      }

      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menghapus konten.');
    }
  }

  const definition = getSectionDefinition(form.pageKey, form.sectionKey);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">Admin</p>
        <h1 className="mt-2 text-2xl font-black text-ink-900 sm:text-3xl">Konten</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Pilih halaman → pilih bagian → isi form → simpan. Tidak perlu JSON untuk bagian umum.
        </p>
      </div>

      <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900">
        <p className="font-semibold">Cara pakai</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Pilih halaman di tombol atas (Beranda/Tentang/Layanan/Kontak).</li>
          <li>Pilih bagian pada dropdown “Bagian yang diedit”.</li>
          <li>Isi judul/deskripsi/CTA, lalu klik Simpan.</li>
          <li>Status <strong>Tampilkan section</strong> mengatur apakah bagian muncul di situs.</li>
        </ol>
        <p className="mt-2 text-xs text-brand-800">
          JSON hanya dipakai untuk “Custom section (lanjutan)”. Bagian resmi memakai form.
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

      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih halaman">
        {pageKeys.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => selectPage(page)}
            aria-pressed={selectedPage === page}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              selectedPage === page
                ? 'bg-ink-900 text-white'
                : 'border border-neutral-300 bg-white text-neutral-700 hover:border-brand-400 hover:text-brand-700'
            }`}
          >
            {page}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-neutral-200 bg-white p-5"
        >
          <h2 className="text-lg font-bold text-ink-900">
            {editingId ? 'Edit bagian' : 'Buat bagian'}
          </h2>

          <label className={`${labelClass} mt-4`}>
            Bagian yang diedit
            <select
              name="section"
              value={selectedKey}
              onChange={(event) => handleSectionChange(event.target.value)}
              className={inputClass}
            >
              <option value="">— Pilih bagian —</option>
              <optgroup label="Bagian resmi">
                {pageDefinitions.map((item) => {
                  const exists = sections.some(
                    (section) =>
                      section.pageKey === item.pageKey && section.sectionKey === item.sectionKey,
                  );
                  return (
                    <option key={item.sectionKey} value={item.sectionKey}>
                      {item.label} {exists ? '• sudah ada' : ''}
                    </option>
                  );
                })}
              </optgroup>
              {customSections.length > 0 ? (
                <optgroup label="Custom section">
                  {customSections.map((section) => (
                    <option key={section.id} value={`id:${section.id}`}>
                      Custom: {section.sectionKey}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              <optgroup label="Lanjutan">
                <option value={CUSTOM_OPTION}>Custom section (JSON lanjutan)</option>
              </optgroup>
            </select>
          </label>

          {definition ? (
            <p className="mt-2 text-xs text-neutral-500">{definition.description}</p>
          ) : null}

          {!definition ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Page key *
                <input
                  name="pageKey"
                  required
                  value={form.pageKey}
                  onChange={(event) => update('pageKey', event.target.value)}
                  disabled={Boolean(editingId)}
                  className={`${inputClass} disabled:bg-neutral-100`}
                />
              </label>
              <label className={labelClass}>
                Section key *
                <input
                  name="sectionKey"
                  required
                  value={form.sectionKey}
                  onChange={(event) => update('sectionKey', event.target.value)}
                  disabled={Boolean(editingId)}
                  placeholder="mis. promo"
                  className={`${inputClass} disabled:bg-neutral-100`}
                />
              </label>
            </div>
          ) : (
            <div className="mt-4 rounded-xl bg-ink-50 px-4 py-3 text-xs text-neutral-600">
              Page: <strong>{form.pageKey}</strong> · Section: <strong>{form.sectionKey}</strong>
            </div>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Urutan
              <input
                type="number"
                min={0}
                name="sortOrder"
                value={form.sortOrder}
                onChange={(event) => update('sortOrder', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="mt-6 flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <input
                type="checkbox"
                name="isVisible" checked={form.isVisible}
                onChange={(event) => update('isVisible', event.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
              />
              Tampilkan section
            </label>
          </div>

          {mode === 'hero' ? (
            <div className="mt-4 space-y-4">
              <label className={labelClass}>
                Eyebrow (teks kecil di atas judul)
                <input
                  name="eyebrow" value={form.eyebrow}
                  onChange={(event) => update('eyebrow', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Judul utama
                <input
                  name="title" value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Deskripsi singkat
                <textarea
                  rows={3}
                  name="description" value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Pills (pisahkan dengan koma)
                <input
                  name="pills" value={form.pills}
                  onChange={(event) => update('pills', event.target.value)}
                  className={inputClass}
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  CTA utama — label
                  <input
                    name="primaryLabel" value={form.primaryLabel}
                    onChange={(event) => update('primaryLabel', event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  CTA utama — URL
                  <input
                    name="primaryUrl" value={form.primaryUrl}
                    onChange={(event) => update('primaryUrl', event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  CTA kedua — label
                  <input
                    name="secondaryLabel" value={form.secondaryLabel}
                    onChange={(event) => update('secondaryLabel', event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  CTA kedua — URL
                  <input
                    name="secondaryUrl" value={form.secondaryUrl}
                    onChange={(event) => update('secondaryUrl', event.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-ink-50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-neutral-700">
                      Fakta singkat (di bawah CTA)
                    </p>
                    <p className="text-xs text-neutral-500">
                      Kosongkan untuk memakai nilai otomatis dari Pengaturan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addFact}
                    className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                  >
                    Tambah baris
                  </button>
                </div>
                <div className="mt-3 space-y-2">
                  {form.facts.map((fact, index) => (
                    <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                      <input
                        value={fact.label}
                        onChange={(event) => updateFact(index, 'label', event.target.value)}
                        placeholder="Label (mis. Minimal order)"
                        className={inputClass}
                      />
                      <input
                        value={fact.value}
                        onChange={(event) => updateFact(index, 'value', event.target.value)}
                        placeholder="Nilai (mis. 100 pcs)"
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => removeFact(index)}
                        className="self-start rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-ink-50 p-4">
                <p className="text-sm font-semibold text-neutral-700">Media hero (foto/video)</p>
                <select
                  value={form.mediaType}
                  onChange={(event) =>
                    update('mediaType', event.target.value as 'image' | 'video')
                  }
                  className={inputClass}
                >
                  <option value="image">Gambar</option>
                  <option value="video">Video</option>
                </select>

                {form.mediaType === 'image' ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className={labelClass}>
                      Upload gambar
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) => handleMediaUpload(event, 'mediaUrl')}
                        disabled={uploadingMedia}
                        className="mt-2 block w-full text-sm text-neutral-600"
                      />
                    </label>
                    <label className={labelClass}>
                      URL gambar
                      <input
                        value={form.mediaUrl}
                        onChange={(event) => update('mediaUrl', event.target.value)}
                        placeholder="https://..."
                        className={inputClass}
                      />
                    </label>
                    {form.mediaUrl ? (
                      <img
                        src={form.mediaUrl}
                        alt="Preview media hero"
                        className="max-h-56 rounded-xl border border-neutral-200 object-cover sm:col-span-2"
                      />
                    ) : null}
                  </div>
                ) : (
                  <div className="mt-3 space-y-3">
                    <label className={labelClass}>
                      URL video (YouTube/MP4)
                      <input
                        value={form.videoUrl}
                        onChange={(event) => update('videoUrl', event.target.value)}
                        placeholder="https://youtube.com/... atau https://.../video.mp4"
                        className={inputClass}
                      />
                    </label>
                    <label className={labelClass}>
                      Poster video (opsional)
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) => handleMediaUpload(event, 'posterUrl')}
                        disabled={uploadingMedia}
                        className="mt-2 block w-full text-sm text-neutral-600"
                      />
                    </label>
                    {form.posterUrl ? (
                      <img
                        src={form.posterUrl}
                        alt="Poster video"
                        className="max-h-56 rounded-xl border border-neutral-200 object-cover"
                      />
                    ) : null}
                    {form.videoUrl ? (
                      <a
                        href={form.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-brand-700"
                      >
                        Buka video →
                      </a>
                    ) : null}
                  </div>
                )}

                {uploadingMedia ? (
                  <p className="mt-2 text-xs text-neutral-500">Mengunggah…</p>
                ) : null}
                {mediaError ? <p className="mt-2 text-xs text-red-600">{mediaError}</p> : null}
              </div>
            </div>
          ) : mode === 'readyStock' ? (
            <div className="mt-4 space-y-4">
              <label className={labelClass}>
                Eyebrow
                <input
                  name="eyebrow" value={form.eyebrow}
                  onChange={(event) => update('eyebrow', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Judul
                <input
                  name="title" value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Deskripsi
                <textarea
                  rows={3}
                  name="description" value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  className={inputClass}
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelClass}>
                  Label CTA
                  <input
                    name="ctaLabel" value={form.ctaLabel}
                    onChange={(event) => update('ctaLabel', event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className={labelClass}>
                  URL CTA
                  <input
                    name="ctaUrl" value={form.ctaUrl}
                    onChange={(event) => update('ctaUrl', event.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
            </div>
          ) : mode === 'gallery' ? (
            <div className="mt-4 space-y-4">
              <label className={labelClass}>
                Eyebrow
                <input
                  name="eyebrow" value={form.eyebrow}
                  onChange={(event) => update('eyebrow', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Judul
                <input
                  name="title" value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Deskripsi
                <textarea
                  rows={3}
                  name="description" value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          ) : mode === 'intro' ? (
            <div className="mt-4 space-y-4">
              <label className={labelClass}>
                Judul
                <input
                  name="title" value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Deskripsi (pisahkan paragraf dengan baris kosong)
                <textarea
                  rows={5}
                  name="description" value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          ) : mode === 'list' ? (
            <div className="mt-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                Tulis satu layanan per baris. Urutan mengikuti urutan baris.
              </div>
              <label className={`${labelClass} mt-3`}>
                Daftar layanan
                <textarea
                  rows={8}
                  value={form.listItems}
                  onChange={(event) => update('listItems', event.target.value)}
                  className={inputClass}
                />
              </label>
            </div>
          ) : (
            <div className="mt-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                Mode lanjutan: tulis JSON objek. Contoh:{' '}
                <code>{'{"title":"Promo","description":"..."}'}</code>. URL harus diawali
                http/https atau path internal.
              </div>
              <label className={`${labelClass} mt-3`}>
                Content JSON
                <textarea
                  rows={10}
                  name="jsonText" value={form.jsonText}
                  onChange={(event) => update('jsonText', event.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </label>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {saving ? 'Menyimpan…' : editingId ? 'Simpan Perubahan' : 'Simpan'}
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={() => {
                  if (definition) {
                    applyDefinition(definition, sections);
                  } else {
                    startCustomSection();
                  }
                }}
                className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
              >
                Reset
              </button>
            ) : null}
          </div>
        </form>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink-900">
              Bagian di halaman {selectedPage}
            </h2>
            <button
              type="button"
              onClick={startCustomSection}
              className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
            >
              + Custom
            </button>
          </div>

          {loading ? (
            <p className="rounded-2xl border border-neutral-200 bg-white px-5 py-8 text-sm text-neutral-500">
              Memuat konten…
            </p>
          ) : (
            <>
              {pageDefinitions.map((item) => {
                const existing = sections.find(
                  (section) =>
                    section.pageKey === item.pageKey && section.sectionKey === item.sectionKey,
                );

                return (
                  <div
                    key={item.sectionKey}
                    className="rounded-2xl border border-neutral-200 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-ink-900">{item.label}</p>
                        <p className="text-xs text-neutral-500">
                          {existing
                            ? `urutan ${existing.sortOrder} · ${existing.isVisible ? 'tampil' : 'disembunyikan'}`
                            : 'belum dibuat'}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          existing
                            ? existing.isVisible
                              ? 'bg-green-100 text-green-800'
                              : 'bg-neutral-100 text-neutral-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {existing ? (existing.isVisible ? 'VISIBLE' : 'HIDDEN') : 'BELUM ADA'}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => applyDefinition(item, sections)}
                        className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                      >
                        {existing ? 'Edit' : 'Buat'}
                      </button>
                      {existing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggle(existing)}
                            className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                          >
                            {existing.isVisible ? 'Sembunyikan' : 'Tampilkan'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(existing)}
                            className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Hapus
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                );
              })}

              {customSections.map((section) => (
                <div
                  key={section.id}
                  className="rounded-2xl border border-neutral-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-ink-900">
                        Custom: {section.sectionKey}
                      </p>
                      <p className="text-xs text-neutral-500">
                        urutan {section.sortOrder} · {section.isVisible ? 'tampil' : 'disembunyikan'}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        section.isVisible
                          ? 'bg-green-100 text-green-800'
                          : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {section.isVisible ? 'VISIBLE' : 'HIDDEN'}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => applyExistingSection(section)}
                      className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggle(section)}
                      className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                    >
                      {section.isVisible ? 'Sembunyikan' : 'Tampilkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(section)}
                      className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
