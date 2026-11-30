// Format file Excel untuk impor. Urutan kolom HARUS sama dengan yang dibaca BE
// (baris pertama = header dan dilewati). Semua impor bersifat semua-atau-tidak-sama-sekali.

export const IMPORT_TEMPLATES = {
  classRooms: {
    title: 'Impor Kelas',
    filename: 'template-import-kelas.xlsx',
    sheetName: 'Kelas',
    columns: [
      { header: 'Code', required: true, hint: 'Kode kelas, mis. X-IPA-1. Unik per tahun ajaran.' },
      { header: 'Name', required: true, hint: 'Nama kelas, mis. X IPA 1.' },
      { header: 'Grade', required: true, hint: 'Angka lebih dari 0, mis. 10.' },
      { header: 'AcademicYear', required: true, hint: 'Tahun ajaran, mis. 2026/2027.' },
      { header: 'Description', hint: 'Opsional.' },
    ],
  },
  guardians: {
    title: 'Impor Wali Murid',
    filename: 'template-import-wali.xlsx',
    sheetName: 'Wali',
    columns: [
      { header: 'GuardianCode', required: true, hint: 'Kode unik, maksimal 30 karakter.' },
      { header: 'FullName', required: true, hint: 'Nama lengkap. Tidak boleh sama dengan wali yang sudah ada.' },
      { header: 'PhoneNumber', required: true, hint: 'Nomor telepon wali.' },
      { header: 'Email', hint: 'Opsional.' },
      { header: 'Address', hint: 'Opsional.' },
      { header: 'Relationship', required: true, hint: 'Ayah, Bapak, Ibu, Mama, atau Wali.' },
      { header: 'Occupation', hint: 'Opsional.' },
    ],
  },
  students: {
    title: 'Impor Siswa',
    filename: 'template-import-siswa.xlsx',
    sheetName: 'Siswa',
    needsAcademicYear: true,
    columns: [
      { header: 'NIS', required: true, hint: 'Unik. Isi sebagai teks agar angka nol di depan tidak hilang.' },
      { header: 'NISN', hint: 'Opsional.' },
      { header: 'FullName', required: true, hint: 'Nama lengkap.' },
      { header: 'Gender', required: true, hint: 'Laki-laki atau Perempuan.' },
      { header: 'BirthPlace', hint: 'Opsional.' },
      { header: 'BirthDate', required: true, hint: 'Format yyyy-MM-dd, mis. 2010-05-17.' },
      { header: 'Address', hint: 'Opsional.' },
      { header: 'PhotoUrl', hint: 'Opsional.' },
      { header: 'ClassRoomCode', required: true, hint: 'Kode kelas pada tahun ajaran yang dipilih.' },
      { header: 'GuardianCode', required: true, hint: 'Kode Wali (GuardianCode) yang sudah terdaftar di tab Wali Murid, bukan nomor telepon.' },
      { header: 'Status', required: true, hint: 'Aktif atau Tidak Aktif.' },
      { header: 'EnrollmentDate', required: true, hint: 'Format yyyy-MM-dd, mis. 2026-07-13.' },
    ],
  },
};
