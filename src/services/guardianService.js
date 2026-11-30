import api, { unwrap } from './api';

// Daftar pilihan wali pada form siswa memuat banyak data sekaligus.
export const getGuardians = (params = { pageNumber: 1, pageSize: 1000 }, signal) =>
  api.get('/master/guardians', { params, signal }).then(unwrap);

export const createGuardian = (payload) =>
  api.post('/master/guardians', payload).then(unwrap);

export const updateGuardian = (id, payload) =>
  api.put(`/master/guardians/${id}`, payload).then(unwrap);

export const deleteGuardian = (id) => api.delete(`/master/guardians/${id}`);
