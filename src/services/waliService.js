import api, { unwrap } from './api';

// studentId kosong = anak pertama milik wali yang login.
const params = (studentId, extra = {}) => ({
  ...(studentId ? { studentId } : {}),
  ...extra,
});

export const getChildren = (signal) =>
  api.get('/wali/students', { signal }).then(unwrap);

export const getHome = (studentId, signal) =>
  api.get('/wali/home', { params: params(studentId), signal }).then(unwrap);

/** month: "yyyy-MM"; kosong = bulan berjalan. */
export const getAttendance = (studentId, month, signal) =>
  api
    .get('/wali/attendance', { params: params(studentId, month ? { month } : {}), signal })
    .then(unwrap);

export const getPoints = (studentId, signal) =>
  api.get('/wali/points', { params: params(studentId), signal }).then(unwrap);
