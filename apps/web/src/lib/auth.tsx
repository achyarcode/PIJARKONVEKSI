/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

export type AdminProfile = {
  id: number;
  name: string;
  email: string;
};

type LoginResult = { ok: true } | { ok: false; message: string };

type AuthPayload = { admin: AdminProfile; csrfToken: string };

type AuthValue = {
  admin: AdminProfile | null;
  csrfToken: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

async function readError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: { message?: string } };
    return payload.error?.message ?? 'Terjadi kesalahan.';
  } catch {
    return 'Terjadi kesalahan.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [csrfToken, setCsrfToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/admin/auth/me`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Belum login.');
        }

        const payload = (await response.json()) as { data: AuthPayload };

        if (!cancelled) {
          setAdmin(payload.data.admin);
          setCsrfToken(payload.data.csrfToken);
        }
      } catch {
        if (!cancelled) {
          setAdmin(null);
          setCsrfToken(null);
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

  async function login(email: string, password: string): Promise<LoginResult> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        return { ok: false, message: await readError(response) };
      }

      const payload = (await response.json()) as { data: AuthPayload };
      setAdmin(payload.data.admin);
      setCsrfToken(payload.data.csrfToken);
      return { ok: true };
    } catch {
      return { ok: false, message: 'Tidak dapat menghubungi server.' };
    }
  }

  async function logout(): Promise<void> {
    try {
      await fetch(`${API_BASE_URL}/api/admin/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      setAdmin(null);
      setCsrfToken(null);
    }
  }

  return (
    <AuthContext.Provider value={{ admin, csrfToken, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider.');
  }

  return context;
}
