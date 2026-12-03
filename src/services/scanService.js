import api from './api';

/**
 * Scan barcode presensi. Mengembalikan bungkus ApiResponse utuh
 * ({ success, message, data }) karena pesan sukses ikut ditampilkan di layar scanner.
 */
export const scanAttendance = (barcodeValue) =>
  api.post('/attendance/scan', { barcodeValue }).then((res) => res.data);
