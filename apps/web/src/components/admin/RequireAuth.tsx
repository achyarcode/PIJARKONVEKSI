import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

export function RequireAuth() {
  const { admin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 text-sm text-neutral-300">
        Memeriksa sesi…
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
