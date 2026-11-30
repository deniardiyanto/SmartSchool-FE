import api, { unwrap } from './api';

export const getClassRooms = (params = { pageNumber: 1, pageSize: 500 }, signal) =>
  api.get('/master/classrooms', { params, signal }).then(unwrap);

export const createClassRoom = (payload) =>
  api.post('/master/classrooms', payload).then(unwrap);

export const updateClassRoom = (id, payload) =>
  api.put(`/master/classrooms/${id}`, payload).then(unwrap);

export const deleteClassRoom = (id) => api.delete(`/master/classrooms/${id}`);
