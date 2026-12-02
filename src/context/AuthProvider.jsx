import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './authContext';
import { CLIENT_TYPE, login as loginRequest } from '../services/authService';
import { clearAuth, loadAuth, saveAuth, UNAUTHORIZED_EVENT } from '../utils/authStorage';
import { parseUtc } from '../utils/format';

export default function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => loadAuth());

  const logout = useCallback(() => {
    clearAuth();
    setAuth(null);
  }, []);

  // clientType: CLIENT_TYPE.WEB (admin/petugas) atau CLIENT_TYPE.MOBILE (wali murid).
  const login = useCallback(async (username, password, clientType = CLIENT_TYPE.WEB) => {
    const data = await loginRequest({ username, password, clientType });
    const next = {
      token: data.token,
      expiresAt: data.expiresAt,
      user: {
        id: data.userId,
        username: data.username,
        fullName: data.fullName,
        role: data.role,
      },
    };
    saveAuth(next);
    setAuth(next);
    return next.user;
  }, []);

  // Sesi dibatalkan oleh interceptor axios saat API membalas 401.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  // Keluar otomatis ketika token kedaluwarsa.
  const expiresAt = auth?.expiresAt;
  useEffect(() => {
    if (!expiresAt) return undefined;
    const remaining = parseUtc(expiresAt).getTime() - Date.now();
    if (Number.isNaN(remaining)) return undefined;

    // setTimeout tidak boleh lebih dari 2^31-1 ms.
    const timer = setTimeout(logout, Math.min(Math.max(remaining, 0), 2147483647));
    return () => clearTimeout(timer);
  }, [expiresAt, logout]);

  const value = useMemo(
    () => ({
      user: auth?.user ?? null,
      token: auth?.token ?? null,
      isAuthenticated: Boolean(auth?.token),
      login,
      logout,
    }),
    [auth, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
