import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { homePathForRole, normalizeRole } from '../../utils/roles';

/**
 * Membatasi route berdasarkan sesi login dan (opsional) role.
 * Catatan: ini pembatas tampilan di sisi FE saja; keamanan sebenarnya
 * tetap harus dijaga oleh validasi token di BE.
 */
export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(normalizeRole(user?.role))) {
    // Role tidak cocok: arahkan ke halaman miliknya (atau login bila tidak dikenal).
    return <Navigate to={homePathForRole(user?.role) ?? '/login'} replace />;
  }

  return <Outlet />;
}
