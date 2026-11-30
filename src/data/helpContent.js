// Isi halaman Bantuan. Ubah teks di sini tanpa menyentuh tampilan.
// Hanya fitur yang sudah ada di aplikasi yang boleh dituliskan.

export const CONTACT = {
  name: 'Deni',
  handle: '@ruang_nalar',
};

export const ROLE_GUIDES = [
  {
    icon: '🛠️',
    title: 'Admin Sekolah',
    steps: [
      'Buka Pengaturan dan isi Aturan Presensi (jam masuk dan pulang dalam WIB, toleransi, poin). Scan barcode tidak bisa dipakai sebelum aturan ini disimpan.',
      'Tambahkan kelas, wali murid, dan siswa di menu Data Siswa (tab Kelas, Wali Murid, dan Siswa), satu per satu atau lewat Impor Excel. Urutannya: Kelas, lalu Wali, lalu Siswa.',
      'Pantau Dashboard: statistik hari ini, rekap presensi, kelas terbaik, dan monitoring peserta didik.',
      'Lihat riwayat kehadiran per tanggal di menu Presensi.',
      'Setelah jam pulang, klik Tutup Hari di menu Presensi supaya siswa yang tidak scan ditandai Alpa.',
      'Unduh rekap bulanan di menu Laporan dalam bentuk Excel.',
    ],
  },
  {
    icon: '📷',
    title: 'Petugas Scan',
    steps: [
      'Scan barcode kartu siswa saat datang. Status Hadir atau Terlambat ditentukan otomatis dari jam scan.',
      'Scan kartu yang sama lagi setelah jam pulang dibuka untuk mencatat jam pulang.',
      'Jika muncul pesan penolakan, baca arti pesannya di bagian Presensi pada FAQ di bawah.',
    ],
    note: 'Halaman Petugas Scan masih dalam pengembangan.',
  },
  {
    icon: '👨‍👩‍👧',
    title: 'Wali Murid',
    steps: [
      'Masuk lewat halaman login wali.',
      'Menu Presensi menampilkan kehadiran anak, dan menu Poin menampilkan poin pelanggarannya.',
      'Menu KAIH dan Profil akan tersedia setelah dikembangkan.',
    ],
    note: 'Halaman Wali Murid masih dalam pengembangan, sehingga tampilannya dapat berubah.',
  },
];

export const FAQ_GROUPS = [
  {
    title: 'Presensi',
    items: [
      {
        q: 'Kapan siswa dihitung Hadir atau Terlambat?',
        a: 'Siswa Hadir jika scan masuk dilakukan sampai Batas Tepat Waktu ditambah Toleransi Terlambat. Setelah itu siswa dihitung Terlambat. Semua jam memakai WIB dan diatur di Pengaturan, bagian Aturan Presensi.',
      },
      {
        q: 'Kenapa muncul pesan "Belum waktunya presensi"?',
        a: 'Scan dilakukan sebelum jam Mulai Masuk. Scan baru diterima setelah jam tersebut tiba.',
      },
      {
        q: 'Kenapa muncul pesan "Belum waktunya pulang"?',
        a: 'Scan kedua (pulang) dilakukan sebelum jam Mulai Pulang. Scan pulang baru diterima setelah jam tersebut tiba.',
      },
      {
        q: 'Apa arti "Attendance hari ini sudah selesai"?',
        a: 'Siswa sudah tercatat masuk dan pulang pada hari itu, sehingga scan berikutnya ditolak.',
      },
      {
        q: 'Apa arti "Siswa sudah ditandai alpa hari ini"?',
        a: 'Hari tersebut sudah ditutup lewat Tutup Hari dan siswa belum scan sebelumnya, sehingga tercatat Alpa. Scan sesudahnya ditolak. Hubungi admin untuk mengoreksi presensi.',
      },
      {
        q: 'Apa arti pesan "Barcode tidak ditemukan", "tidak aktif", atau "expired"?',
        a: 'Barcode belum terdaftar, sudah dinonaktifkan, atau sudah melewati tanggal kedaluwarsa. Hubungi admin untuk memeriksa data kartu siswa.',
      },
      {
        q: 'Apa itu Tutup Hari?',
        a: 'Tombol di menu Presensi yang menandai Alpa semua siswa aktif yang belum punya presensi pada tanggal terpilih, lengkap dengan poin Alpa dari Pengaturan. Aman diulang karena siswa yang sudah punya presensi dilewati.',
      },
      {
        q: 'Kenapa Tutup Hari ditolak?',
        a: 'Ada tiga kemungkinan: hari ini belum melewati jam Mulai Pulang, tanggalnya belum punya satu pun presensi (dianggap bukan hari efektif), atau tanggalnya di masa depan.',
      },
    ],
  },
  {
    title: 'Poin dan status siswa',
    items: [
      {
        q: 'Apa arti poin pelanggaran?',
        a: 'Semakin besar poin, semakin banyak pelanggaran. Poin bertambah, misalnya saat siswa terlambat, sesuai nilai di Aturan Presensi. Koreksi bernilai negatif mengurangi total, dan total tidak pernah di bawah 0.',
      },
      {
        q: 'Apa arti status Aktif, Peringatan, dan Pembinaan?',
        a: 'Status ditentukan dari total poin pelanggaran siswa. Di bawah batas Peringatan berstatus Aktif, mulai batas Peringatan berstatus Peringatan, dan mulai batas Pembinaan berstatus Pembinaan. Jika belum diubah, batasnya 15 dan 25. Batas ini dapat diatur di Pengaturan, bagian Ambang Status Siswa.',
      },
      {
        q: 'Bagaimana persentase presensi di Dashboard dihitung?',
        a: 'Jumlah hari Hadir ditambah Terlambat dalam bulan berjalan, dibagi hari efektif. Hari efektif adalah tanggal yang punya data presensi.',
      },
      {
        q: 'Apa arti "Belum tercatat" pada Rekap Presensi?',
        a: 'Jumlah siswa aktif yang belum punya data presensi hari itu.',
      },
    ],
  },
  {
    title: 'KAIH',
    items: [
      {
        q: 'Apa itu KAIH?',
        a: '7 Kebiasaan Anak Indonesia Hebat: bangun pagi, beribadah, berolahraga, makan sehat, belajar, bermasyarakat, dan tidur cepat.',
      },
      {
        q: 'Kenapa angka KAIH masih 0%?',
        a: 'Fitur pengisian KAIH belum tersedia di aplikasi, jadi belum ada data yang bisa dihitung.',
      },
    ],
  },
  {
    title: 'Laporan',
    items: [
      {
        q: 'Bagaimana mengunduh laporan ke Excel?',
        a: 'Buka menu Laporan, pilih tab (Presensi, Poin Pelanggaran, atau KAIH), atur periode dan kelas, lalu klik Ekspor Excel. Semua baris pada filter itu ikut diunduh, bukan hanya halaman yang tampil. Tombol CSV tersedia untuk format teks.',
      },
      {
        q: 'Kenapa laporan Poin Pelanggaran tidak memuat semua siswa?',
        a: 'Laporan ini hanya menampilkan siswa yang punya poin pelanggaran lebih dari 0 pada periode terpilih.',
      },
    ],
  },
  {
    title: 'Impor Excel',
    items: [
      {
        q: 'Dalam urutan apa data harus diimpor?',
        a: 'Impor Kelas dulu, lalu Wali Murid, baru Siswa. Impor siswa mencari kelas dan wali yang sudah ada, jadi keduanya harus terdaftar lebih dulu.',
      },
      {
        q: 'Bagaimana format file Excel-nya?',
        a: 'File harus berformat .xlsx. Baris pertama adalah header dan dilewati. Urutan kolom harus sama dengan template, jadi gunakan tombol Unduh template di jendela Impor, lalu isi mulai baris kedua.',
      },
      {
        q: 'Kenapa impor gagal dan tidak ada data yang tersimpan?',
        a: 'Impor bersifat semua atau tidak sama sekali. Jika satu baris saja salah, tidak ada baris yang disimpan. Daftar baris yang bermasalah ditampilkan (misalnya "Baris 3: ..."). Perbaiki baris tersebut lalu upload ulang.',
      },
      {
        q: 'Apa yang harus diisi pada impor siswa?',
        a: 'Pilih atau isi Tahun Ajaran (kolom Kode Kelas dicocokkan dengan kelas pada tahun ajaran itu). Gender diisi Laki-laki atau Perempuan, Status diisi Aktif atau Tidak Aktif, dan tanggal berformat yyyy-MM-dd, misalnya 2010-05-17. Kolom wali diisi dengan Kode Wali (GuardianCode) yang terlihat di tab Wali Murid, bukan nomor telepon.',
      },
      {
        q: 'Muncul pesan "Guardian dengan code ... tidak ditemukan". Apa artinya?',
        a: 'Kode wali yang ditulis di Excel belum terdaftar. Impor atau tambahkan wali itu lebih dulu, lalu periksa penulisan kodenya di tab Wali Murid.',
      },
      {
        q: 'Apa yang dianggap duplikat dan ditolak?',
        a: 'NIS yang sudah ada, kombinasi kode kelas dan tahun ajaran yang sudah ada, kode wali atau nama wali yang sudah ada, serta baris ganda di dalam file yang sama.',
      },
      {
        q: 'Nilai apa yang diterima untuk hubungan wali (Relationship)?',
        a: 'Ayah atau Bapak, Ibu atau Mama, dan Wali. Nilai lain ditolak.',
      },
    ],
  },
  {
    title: 'Aktivitas Terbaru di Dashboard',
    items: [
      {
        q: 'Aktivitas apa saja yang ditampilkan?',
        a: 'Lima aktivitas terbaru dari: siswa baru yang ditambahkan lewat form, impor siswa (satu entri per impor, bukan per siswa), presensi yang dibuat atau diubah manual, poin pelanggaran yang ditambah atau dikoreksi manual, dan Tutup Hari.',
      },
      {
        q: 'Kenapa siswa baru saya tidak muncul di Aktivitas Terbaru?',
        a: 'Aktivitas hanya dicatat saat siswa ditambahkan lewat form atau diimpor, dan hanya untuk kejadian sesudah pencatatan itu aktif. Data yang dibuat sebelumnya tidak ikut tampil. Daftar ini juga hanya memuat lima aktivitas terbaru, sehingga yang lebih lama bergeser keluar.',
      },
      {
        q: 'Apakah scan barcode dan impor kelas atau wali tercatat?',
        a: 'Tidak. Scan barcode tidak dicatat di Aktivitas Terbaru, begitu juga impor kelas dan wali. Hasil scan dapat dilihat di menu Presensi.',
      },
    ],
  },
  {
    title: 'Data siswa',
    items: [
      {
        q: 'Kenapa saya tidak bisa menambah siswa?',
        a: 'Form membutuhkan kelas dan wali murid. Pastikan keduanya sudah terdaftar, lalu isi semua kolom yang wajib.',
      },
    ],
  },
];
