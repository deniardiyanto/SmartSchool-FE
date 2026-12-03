// Format file Excel untuk impor. Urutan kolom HARUS sama dengan yang dibaca BE
// (baris pertama = header dan dilewati). Impor bersifat semua-atau-tidak-sama-sekali.
//
// Satu template untuk semua menu: satu baris = satu siswa. Kelas, wali, siswa, dan kartu
// barcode dibuat sekaligus. Kode wali (G...) dan nomor kartu (B...) dibuat otomatis.

export const IMPORT_TEMPLATES = {
  master: {
    title: 'Impor Data Siswa, Kelas, Wali & Barcode',
    filename: 'template-import-data-master.xlsx',
    sheetName: 'Data',
    columns: [
      { header: 'KodeKelas', required: true, hint: 'Kode kelas, mis. 7A. Kelas dibuat otomatis bila belum ada.' },
      { header: 'NamaKelas', hint: 'Dipakai saat kelas baru dibuat. Kosong = memakai kode kelas.' },
      { header: 'Tingkat', hint: 'Angka, mis. 7. Dipakai saat kelas baru dibuat.' },
      { header: 'TahunAjaran', required: true, hint: 'Mis. 2026/2027. Dua karakter belakangnya (27) dipakai pada kode wali dan nomor kartu.' },
      { header: 'DeskripsiKelas', hint: 'Opsional.' },
      { header: 'NamaWali', required: true, hint: 'Nama lengkap wali.' },
      { header: 'NoHPWali', required: true, hint: 'Isi sebagai teks agar angka 0 di depan tidak hilang. Nomor yang sama = wali yang sama (kakak-adik).' },
      { header: 'Hubungan', hint: 'Ayah, Ibu, atau Wali. Kosong = Wali.' },
      { header: 'EmailWali', hint: 'Opsional.' },
      { header: 'PekerjaanWali', hint: 'Opsional.' },
      { header: 'AlamatWali', hint: 'Opsional.' },
      { header: 'NIS', required: true, hint: 'Unik, isi sebagai teks. Juga menjadi isi barcode.' },
      { header: 'NISN', hint: 'Opsional.' },
      { header: 'NamaSiswa', required: true, hint: 'Nama lengkap siswa.' },
      { header: 'JenisKelamin', required: true, hint: 'Laki-laki atau Perempuan (boleh L / P).' },
      { header: 'TempatLahir', hint: 'Opsional.' },
      { header: 'TanggalLahir', required: true, hint: 'Format yyyy-MM-dd, mis. 2012-05-17.' },
      { header: 'AlamatSiswa', hint: 'Opsional.' },
      { header: 'Status', hint: 'Aktif atau Tidak Aktif. Kosong = Aktif.' },
      { header: 'TanggalMasuk', hint: 'Format yyyy-MM-dd. Kosong = hari ini.' },
    ],
  },
};

export const IMPORT_AUTO_CODES = [
  { label: 'Kode wali', pattern: 'G + KodeKelas + 2 karakter belakang TahunAjaran + urutan 01, 02, ...', example: 'G7A2701' },
  { label: 'Nomor kartu', pattern: 'B + KodeKelas + 2 karakter belakang TahunAjaran + urutan 01, 02, ...', example: 'B7A2701' },
  { label: 'Barcode', pattern: 'Sama dengan NIS siswa', example: '2026001' },
];
