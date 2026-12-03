import axios from 'axios';
import { clearAuth, getToken, UNAUTHORIZED_EVENT } from '../utils/authStorage';

// VITE_API_URL berisi host saja (mis. http://localhost:5075); prefix /api ditambahkan di sini.
const host = (import.meta.env.VITE_API_URL || 'https://dioxide-devious-lantern.ngrok-free.dev').replace(/\/+$/, '');

// const api = axios.create({
//   baseURL: `${host}/api`,
//   timeout: 15000,
// });

const api = axios.create({
  baseURL: `${host}/api`,
  timeout: 15000,
  // Lewati halaman peringatan ngrok (versi gratis). Halaman itu tidak punya header CORS,
  // sehingga browser melaporkannya sebagai error CORS.
  headers: { 'ngrok-skip-browser-warning': 'true' },
});

// Sertakan token login pada setiap request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 selain dari halaman login berarti sesi habis: hapus sesi dan beri tahu aplikasi.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error?.config?.url?.includes('/auth/login');
    if (error?.response?.status === 401 && !isLoginCall) {
      clearAuth();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  },
);

/**
 * Ambil pesan error yang ramah dari response ApiResponse<T>
 * ({ success, message, data, errors }) atau dari error jaringan.
 */
export function getErrorMessage(error) {
  const body = error?.response?.data;

  // Error dari middleware BE memakai huruf besar (Message/Errors), respons sukses camelCase.
  const errors = body?.errors ?? body?.Errors;
  const message = body?.message ?? body?.Message;

  if (errors) {
    const list = Array.isArray(errors) ? errors : Object.values(errors).flat();
    if (list.length > 0) return list.join(', ');
  }
  if (message) return message;
  if (body?.title) return body.title;
  if (error?.code === 'ERR_NETWORK') {
    return 'Tidak dapat terhubung ke server. Periksa koneksi atau pengaturan CORS API.';
  }
  if (error?.code === 'ECONNABORTED') return 'Permintaan ke server terlalu lama.';
  return error?.message || 'Terjadi kesalahan.';
}

/** Ambil `data` dari bungkus ApiResponse<T>. */
export const unwrap = (response) => response.data?.data;

export default api;
