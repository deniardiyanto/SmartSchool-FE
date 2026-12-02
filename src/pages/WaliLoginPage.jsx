import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import { CLIENT_TYPE } from '../services/authService';
import { ROLES, normalizeRole } from '../utils/roles';

export default function WaliLoginPage() {
  const { isAuthenticated, user, login, logout } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (isAuthenticated && normalizeRole(user?.role) === ROLES.GUARDIAN) {
    return <Navigate to="/wali" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!username.trim()) return setError('NIS wajib diisi.');
    if (password.length < 6) return setError('Password minimal 6 karakter.');

    setSubmitting(true);
    setError(null);
    try {
      const loggedIn = await login(username.trim(), password, CLIENT_TYPE.MOBILE);
      if (normalizeRole(loggedIn.role) !== ROLES.GUARDIAN) {
        logout();
        throw new Error('Akun ini bukan akun wali murid.');
      }
      navigate('/wali', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="mb-6">
          <p className="text-xs font-medium text-gray-500">SMAN 1 Kota Mungkid</p>
          <h1 className="text-2xl font-bold text-gray-800">Masuk Wali Murid</h1>
          <p className="text-sm text-gray-400 mt-1">Masuk dengan NIS anak dan password akun wali.</p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 bg-red-50 border border-red-100 text-red-700 rounded-lg px-3 py-2 text-sm mb-4"
          >
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="wali-username" className="block text-sm font-medium text-gray-700 mb-1">
              NIS Siswa
            </label>
            <input
              id="wali-username"
              type="text"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="wali-password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="wali-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 pr-10 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}
