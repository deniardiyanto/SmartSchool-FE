import { parseUtc } from './format';

const KEY = 'smartschool.auth';

/** Event yang dikirim saat API membalas 401 (token tidak valid / kedaluwarsa). */
export const UNAUTHORIZED_EVENT = 'smartschool:unauthorized';

/** Baca sesi tersimpan; mengembalikan null bila kosong, rusak, atau kedaluwarsa. */
export function loadAuth() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;

    const auth = JSON.parse(raw);
    if (!auth?.token || !auth?.user) return null;

    if (auth.expiresAt && parseUtc(auth.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(KEY);
      return null;
    }
    return auth;
  } catch {
    return null;
  }
}

export function saveAuth(auth) {
  try {
    localStorage.setItem(KEY, JSON.stringify(auth));
  } catch {
    // Penyimpanan tidak tersedia (mis. mode privat); sesi hanya hidup di memori.
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // diabaikan
  }
}

export const getToken = () => loadAuth()?.token ?? null;
