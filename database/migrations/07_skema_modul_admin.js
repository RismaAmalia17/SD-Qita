import kolamKoneksi from '../../config/database.js';

async function migrasiModulAdmin() {
  console.log('🚀 Menjalankan migrasi modul administrasi SD Qita...');

  // 1. Tabel Jadwal Wawancara Siswa
  await kolamKoneksi.query(`
    CREATE TABLE IF NOT EXISTS jadwal_wawancara_siswa (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nomor_registrasi VARCHAR(30) NOT NULL,
      nama_calon_siswa VARCHAR(150) NOT NULL,
      nama_orang_tua_wali VARCHAR(150) NOT NULL,
      nomor_whatsapp VARCHAR(25) NOT NULL,
      tanggal_wawancara DATE NOT NULL,
      waktu_mulai VARCHAR(10) NOT NULL,
      lokasi_ruangan VARCHAR(120) NOT NULL DEFAULT 'Ruang Konsultasi & Observasi SD Qita',
      pewawancara VARCHAR(120) NOT NULL DEFAULT 'Tim Psikolog & Guru BK SD Qita',
      status ENUM('Dijadwalkan', 'Selesai', 'Dibatalkan') DEFAULT 'Dijadwalkan',
      hasil_wawancara ENUM('Belum Ada', 'Lolos', 'Pertimbangan', 'Tidak Lolos') DEFAULT 'Belum Ada',
      catatan_hasil TEXT NULL,
      dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      diperbarui_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_wawancara_reg (nomor_registrasi),
      INDEX idx_wawancara_tgl (tanggal_wawancara)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 2. Tabel Data Siswa Aktif
  await kolamKoneksi.query(`
    CREATE TABLE IF NOT EXISTS data_siswa_aktif (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nisn VARCHAR(20) NOT NULL UNIQUE,
      nomor_registrasi VARCHAR(30) NOT NULL UNIQUE,
      nama_lengkap VARCHAR(150) NOT NULL,
      nama_panggilan VARCHAR(60) NOT NULL,
      jenis_kelamin ENUM('Laki-laki', 'Perempuan') NOT NULL,
      tempat_lahir VARCHAR(80) NOT NULL,
      tanggal_lahir DATE NOT NULL,
      kelas VARCHAR(50) NOT NULL DEFAULT 'Kelas 1 Thayyibah',
      program VARCHAR(100) NOT NULL DEFAULT 'Reguler Bilingual Berkarakter',
      tahun_ajaran VARCHAR(20) NOT NULL DEFAULT '2026/2027',
      nama_orang_tua_wali VARCHAR(150) NOT NULL,
      nomor_whatsapp VARCHAR(25) NOT NULL,
      alamat TEXT NOT NULL,
      status_siswa ENUM('Aktif', 'Lulus', 'Pindah', 'Cuti') DEFAULT 'Aktif',
      dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      diperbarui_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_siswa_nisn (nisn),
      INDEX idx_siswa_kelas (kelas),
      INDEX idx_siswa_status (status_siswa)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 3. Seed data contoh jika tabel masih kosong
  const [cekWawancara] = await kolamKoneksi.query('SELECT COUNT(*) as total FROM jadwal_wawancara_siswa');
  if (cekWawancara[0].total === 0) {
    await kolamKoneksi.query(`
      INSERT INTO jadwal_wawancara_siswa 
      (nomor_registrasi, nama_calon_siswa, nama_orang_tua_wali, nomor_whatsapp, tanggal_wawancara, waktu_mulai, lokasi_ruangan, pewawancara, status, hasil_wawancara, catatan_hasil)
      VALUES 
      ('REG-2026-7792', 'Muhammad Farhan Al-Ghifari', 'Bpk. Hendra Setiawan', '081234567890', '2026-11-20', '08:30', 'Ruang Ramah Anak & Observasi SD Qita', 'Ust. Ahmad & Ibu Nurul, S.Psi', 'Dijadwalkan', 'Belum Ada', 'Berkas telah lengkap. Siap observasi motorik dan kesiapan belajar.'),
      ('REG-2026-1953', 'Risma Amalia Putri', 'Arif Udin', '085712345678', '2026-11-18', '09:00', 'Ruang Konsultasi Keluarga SD Qita', 'Ust. Muhammad Syaifuddin, S.TP.', 'Selesai', 'Lolos', 'Ananda sangat ceria, kemandirian baik, sosialisasi aktif dan antusias belajar.'),
      ('REG-2026-5089', 'Ahmad Zaki Mubarak', 'Hj. Siti Rahmawati', '081398765432', '2026-11-22', '10:00', 'Ruang Ramah Anak & Observasi SD Qita', 'Tim Guru BK SD Qita', 'Dijadwalkan', 'Belum Ada', 'Menunggu konfirmasi kehadiran dari orang tua.')
    `);
    console.log('✅ Berhasil menyuntikkan data awal jadwal wawancara.');
  }

  const [cekSiswa] = await kolamKoneksi.query('SELECT COUNT(*) as total FROM data_siswa_aktif');
  if (cekSiswa[0].total === 0) {
    await kolamKoneksi.query(`
      INSERT INTO data_siswa_aktif 
      (nisn, nomor_registrasi, nama_lengkap, nama_panggilan, jenis_kelamin, tempat_lahir, tanggal_lahir, kelas, program, tahun_ajaran, nama_orang_tua_wali, nomor_whatsapp, alamat, status_siswa)
      VALUES 
      ('0192837461', 'REG-2026-1953', 'Risma Amalia Putri', 'Risma', 'Perempuan', 'Banyumas', '2019-04-15', 'Kelas 1 Thayyibah', 'Reguler Bilingual Berkarakter', '2026/2027', 'Arif Udin', '085712345678', 'Karangsalam Kidul, RT 02/RW 03, Kedungbanteng, Banyumas', 'Aktif'),
      ('0192837462', 'REG-2026-7792', 'Muhammad Farhan Al-Ghifari', 'Farhan', 'Laki-laki', 'Purwokerto', '2019-02-10', 'Kelas 1 Firdaus', 'Tahfidz & Karakter Qur''ani', '2026/2027', 'Bpk. Hendra Setiawan', '081234567890', 'Gg. Kampus, Karangsalam Kidul, Kedungbanteng', 'Aktif'),
      ('0183746591', 'REG-2025-1102', 'Aisyah Humaira Azzahra', 'Aisyah', 'Perempuan', 'Purwokerto', '2018-09-08', 'Kelas 2 Thayyibah', 'Reguler Bilingual Berkarakter', '2026/2027', 'dr. Danang Prasetyo', '081299887766', 'Perum Griya Satria Mandalatama Blok C-12, Purwokerto', 'Aktif'),
      ('0172635482', 'REG-2024-0941', 'Fathan Rayyan Al-Farizi', 'Rayyan', 'Laki-laki', 'Banyumas', '2017-12-01', 'Kelas 3 Thayyibah', 'Tahfidz & Karakter Qur''ani', '2026/2027', 'Ust. Lukman Hakim', '081377889900', 'Jl. Supriyadi No. 45, Purwokerto Timur', 'Aktif')
    `);
    console.log('✅ Berhasil menyuntikkan data awal siswa aktif.');
  }

  console.log('🎉 Migrasi modul administrasi SD Qita selesai dengan sukses!');
  process.exit(0);
}

migrasiModulAdmin().catch((err) => {
  console.error('❌ Gagal menjalankan migrasi:', err);
  process.exit(1);
});
