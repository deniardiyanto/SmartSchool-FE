// Nama role sesuai tabel roles di BE (dibandingkan tanpa peduli huruf besar/kecil).
export const ROLES = {
  ADMIN: 'ADMIN',
  SCAN_OFFICER: 'SCAN_OFFICER',
  GUARDIAN: 'GUARDIAN',
};

export const normalizeRole = (role) => (role || '').toUpperCase();

/** Halaman awal tiap role; null bila role tidak dikenal. */
export function homePathForRole(role) {
  switch (normalizeRole(role)) {
    case ROLES.ADMIN:
      return '/admin';
    case ROLES.SCAN_OFFICER:
      return '/scan';
    case ROLES.GUARDIAN:
      return '/wali';
    default:
      return null;
  }
}

export function roleLabel(role) {
  switch (normalizeRole(role)) {
    case ROLES.ADMIN:
      return 'Admin';
    case ROLES.SCAN_OFFICER:
      return 'Petugas Scan';
    case ROLES.GUARDIAN:
      return 'Wali Murid';
    default:
      return role || '-';
  }
}
