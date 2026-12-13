import { useEffect, useState, type FormEvent } from 'react';
import { adminRequest } from '../../lib/admin-api';
import { useAuth } from '../../lib/auth';
import { usePageTitle } from '../../lib/usePageTitle';

type AdminUser = {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
};

type UserForm = {
  name: string;
  email: string;
  password: string;
  isActive: boolean;
};

const emptyForm: UserForm = { name: '', email: '', password: '', isActive: true };

const inputClass =
  'mt-1 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';
const labelClass = 'block text-sm font-semibold text-neutral-700';

export function AdminUserListPage() {
  usePageTitle('Akun Admin');

  const { admin, csrfToken } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const payload = await adminRequest<{ data: AdminUser[] }>('/api/admin/users');

        if (!cancelled) {
          setUsers(payload.data);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Gagal memuat akun admin.');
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

  function update<K extends keyof UserForm>(key: K, value: UserForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(user: AdminUser) {
    setEditingId(user.id);
    setForm({ name: user.name, email: user.email, password: '', isActive: user.isActive });
    setError(null);
    setSuccess(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const payload = {
      name: form.name,
      email: form.email,
      ...(form.password.trim() ? { password: form.password } : {}),
      isActive: form.isActive,
    };

    try {
      if (editingId) {
        await adminRequest(`/api/admin/users/${editingId}`, {
          method: 'PATCH',
          body: payload,
          csrfToken,
        });
        setSuccess('Akun admin diperbarui.');
      } else {
        await adminRequest('/api/admin/users', {
          method: 'POST',
          body: { ...payload, password: form.password },
          csrfToken,
        });
        setSuccess('Akun admin dibuat.');
      }

      resetForm();
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menyimpan akun admin.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(user: AdminUser) {
    if (!window.confirm(`Nonaktifkan akun "${user.name}"?`)) {
      return;
    }

    try {
      await adminRequest(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        body: { isActive: false },
        csrfToken,
      });
      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menonaktifkan akun.');
    }
  }

  async function handleDelete(user: AdminUser) {
    if (!window.confirm(`Hapus akun "${user.name}"?`)) {
      return;
    }

    try {
      await adminRequest<void>(`/api/admin/users/${user.id}`, {
        method: 'DELETE',
        csrfToken,
      });

      if (editingId === user.id) {
        resetForm();
      }

      setReloadKey((key) => key + 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Gagal menghapus akun.');
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">Admin</p>
        <h1 className="mt-2 text-2xl font-black text-ink-900 sm:text-3xl">Akun Admin</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Kelola akun admin. Minimal satu admin aktif harus selalu ada.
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

      <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr] lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-neutral-200 bg-white p-5"
        >
          <h2 className="text-lg font-bold text-ink-900">
            {editingId ? 'Edit akun admin' : 'Tambah akun admin'}
          </h2>
          <div className="mt-4 space-y-4">
            <label className={labelClass}>
              Nama *
              <input
                required
                name="name"
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Email *
              <input
                required
                type="email"
                name="email"
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Password {editingId ? '(kosongkan jika tidak diubah)' : '*'}
              <input
                type="password"
                name="password"
                required={!editingId}
                minLength={8}
                value={form.password}
                onChange={(event) => update('password', event.target.value)}
                className={inputClass}
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={(event) => update('isActive', event.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500"
              />
              Akun aktif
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
            <p className="px-5 py-8 text-sm text-neutral-500">Memuat akun admin…</p>
          ) : users.length === 0 ? (
            <p className="px-5 py-8 text-sm text-neutral-500">Belum ada akun admin.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-ink-900 text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Admin</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Dibuat</th>
                    <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {users.map((user) => {
                    const isSelf = admin?.id === user.id;

                    return (
                      <tr key={user.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-ink-900">
                            {user.name} {isSelf ? <span className="text-xs text-brand-700">(Anda)</span> : null}
                          </p>
                          <p className="text-xs text-neutral-500">{user.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              user.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-neutral-100 text-neutral-700'
                            }`}
                          >
                            {user.isActive ? 'AKTIF' : 'NONAKTIF'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-neutral-600">
                          {new Date(user.createdAt).toLocaleDateString('id-ID')}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(user)}
                              className="rounded-full border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-brand-400 hover:text-brand-700"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeactivate(user)}
                              disabled={isSelf || !user.isActive}
                              title={
                                isSelf
                                  ? 'Tidak dapat menonaktifkan akun sendiri'
                                  : 'Nonaktifkan akun'
                              }
                              className="rounded-full border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Nonaktifkan
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(user)}
                              disabled={isSelf}
                              title={isSelf ? 'Tidak dapat menghapus akun sendiri' : 'Hapus akun'}
                              className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
