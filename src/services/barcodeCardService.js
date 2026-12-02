import api, { unwrap } from './api';

// Parameter filter BE: search, isActive, pageNumber, pageSize.
export const getBarcodeCards = (params = { pageNumber: 1, pageSize: 1000 }, signal) =>
  api.get('/master/barcodecards', { params, signal }).then(unwrap);

export const createBarcodeCard = (payload) =>
  api.post('/master/barcodecards', payload).then(unwrap);

export const updateBarcodeCard = (id, payload) =>
  api.put(`/master/barcodecards/${id}`, payload).then(unwrap);

export const deleteBarcodeCard = (id) => api.delete(`/master/barcodecards/${id}`);
