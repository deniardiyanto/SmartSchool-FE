import { useCallback, useState } from 'react';

const KEY = 'smartschool.wali.student';

/** Anak yang sedang dipilih wali; disimpan di browser agar sama di semua halaman. */
export default function useWaliStudent() {
  const [studentId, setId] = useState(() => {
    try {
      return localStorage.getItem(KEY) || null;
    } catch {
      return null;
    }
  });

  const setStudentId = useCallback((id) => {
    setId(id || null);
    try {
      if (id) localStorage.setItem(KEY, id);
      else localStorage.removeItem(KEY);
    } catch {
      // diabaikan
    }
  }, []);

  return [studentId, setStudentId];
}
