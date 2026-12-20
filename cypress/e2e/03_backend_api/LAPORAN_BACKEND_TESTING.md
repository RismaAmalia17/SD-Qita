# Laporan Backend Automation Testing (Cypress.js) — Website SD Qita Purwokerto

## 1. Informasi Eksekusi Pengujian

- **Aplikasi**: Website SD Qita Purwokerto (Laravel 12 REST API + JWT Authentication + MySQL `sd_qita_db` + Midtrans Sandbox)
- **Framework Automation**: Cypress `16.5.0` (`cy.request()` murni, tanpa Postman/Newman)
- **Browser Runner**: Chrome 158 (headless)
- **File Pengujian**: `cypress/e2e/03_backend_api/backend_api.cy.js`
- **API Base URL**: `http://127.0.0.1:8000/api`
- **Jumlah Modul Diuji**: 16 Modul (**95 / 95 rute `/api/*`** terdaftar di `routes/api.php`)
- **Total Skenario (`it` blocks)**: 31
- **Total PASS**: 31 (100%)
- **Total FAIL / N/A / BLOCKED / Pending / Skipped**: 0 / 0 / 0 / 0 / 0
- **Durasi Eksekusi Terakhir**: 2 menit 57 detik (`02:57`)
- **Screenshot Bukti**: 16 berkas PNG Cypress Test Runner pada `cypress/screenshots/backend_api.cy.js/`
- **Rekaman Video**: `cypress/videos/backend_api.cy.js.mp4`

---

## 2. Rekapitulasi Hasil Pengujian & Pemetaan 95 Rute API per Modul

| Modul | Daftar Rute Terdaftar (`routes/api.php`) | Jml Rute | Total Test (`it`) | PASS | FAIL | N/A | BLOCKED | Bukti Screenshot |
|---|---|---:|---:|---:|---:|---:|---:|---|
| 1. Authentication & Session | `POST /api/login`, `/login-terpadu`, `/login-admin`, `/login-siswa`, `/auth/login`, `/auth/login-terpadu`, `/auth/login-admin`, `/auth/login-siswa`; `GET /api/profil`, `/auth/profil`; `POST /api/logout`, `/auth/logout` | 12 | 3 | 3 | 0 | 0 | 0 | `modul-01-auth-session.png` |
| 2. Public Website | `GET /api/profil-sekolah`, `/program-unggulan`, `/persyaratan-pendaftaran`, `/informasi-wawancara`, `GET/POST /api/testimoni`, `POST /api/pesan-kontak` + 7 alias `/api/umum/*` | 14 | 3 | 3 | 0 | 0 | 0 | `modul-02-public-website.png` |
| 3. PPDB & Midtrans Publik | `POST /api/pendaftaran-siswa-baru`, `POST /api/umum/pendaftaran-siswa-baru`, `GET /api/cek-status-pendaftaran/{no}`, `GET /api/umum/cek-status-pendaftaran/{no}`, `GET /api/umum/tagihan-pembayaran/{no}`, `GET /api/umum/bukti-pembayaran/{no}`, `POST /api/umum/bayar-charge/{no}`, `POST /api/midtrans-webhook` | 8 | 2 | 2 | 0 | 0 | 0 | `modul-03-ppdb-midtrans.png` |
| 4. Dashboard Admin & Notifikasi | `GET /api/admin/statistik-dasbor`, `GET /api/admin/notifikasi`, `POST /api/admin/notifikasi/baca-semua`, `POST /api/admin/notifikasi/{id}/baca` | 4 | 2 | 2 | 0 | 0 | 0 | `modul-04-dashboard-notifikasi.png` |
| 5. Pendaftaran Admin | `GET/POST /api/admin/pendaftaran`, `PUT /api/admin/pendaftaran/{id}`, `PUT /api/admin/pendaftaran/{id}/status`, `DELETE /api/admin/pendaftaran/{id}` | 5 | 2 | 2 | 0 | 0 | 0 | `modul-05-pendaftaran-admin.png` |
| 6. Wawancara Admin | `GET/POST /api/admin/wawancara`, `PUT/DELETE /api/admin/wawancara/{id}` | 4 | 2 | 2 | 0 | 0 | 0 | `modul-06-wawancara-admin.png` |
| 7. Data Siswa Admin | `GET/POST /api/admin/siswa`, `PUT/DELETE /api/admin/siswa/{id}` | 4 | 2 | 2 | 0 | 0 | 0 | `modul-07-data-siswa-admin.png` |
| 8. Manajemen Pengguna Admin | `GET/POST /api/admin/pengguna`, `PUT /api/admin/pengguna/{id}/kata-sandi`, `PUT /api/admin/pengguna/{id}/status`, `DELETE /api/admin/pengguna/{id}` | 5 | 2 | 2 | 0 | 0 | 0 | `modul-08-manajemen-pengguna.png` |
| 9. Pengelolaan Tagihan Admin | `GET/POST /api/admin/tagihan`, `PUT/DELETE /api/admin/tagihan/{id}` | 4 | 2 | 2 | 0 | 0 | 0 | `modul-09-tagihan-admin.png` |
| 10. Master Tarif & Inklusi | `GET/POST /api/admin/master-tarif`, `GET /api/admin/tarif-siswa/{no}`, `GET /api/admin/siswa-inklusi`, `POST /api/admin/kategori-inklusi` | 5 | 2 | 2 | 0 | 0 | 0 | `modul-10-master-tarif-inklusi.png` |
| 11. Transaksi Pembayaran Admin | `GET /api/admin/transaksi` | 1 | 1 | 1 | 0 | 0 | 0 | `modul-11-transaksi-admin.png` |
| 12. Pengelolaan Pengeluaran Admin | `GET /api/admin/pengeluaran/ringkasan`, `GET/POST /api/admin/pengeluaran`, `GET/POST/PUT/DELETE /api/admin/pengeluaran/{id}`, `GET /api/admin/pengeluaran/{id}/bukti`, `GET/POST /api/admin/pengeluaran-kategori`, `PUT /api/admin/pengeluaran-kategori/{id}`, `GET /api/admin/pengeluaran-laporan` | 12 | 2 | 2 | 0 | 0 | 0 | `modul-12-pengeluaran-admin.png` |
| 13. Laporan Admin | `GET /api/admin/laporan` | 1 | 1 | 1 | 0 | 0 | 0 | `modul-13-laporan-admin.png` |
| 14. Tabungan Siswa Admin | `GET /api/admin/tabungan` | 1 | 1 | 1 | 0 | 0 | 0 | `modul-14-tabungan-admin.png` |
| 15. Profil Sekolah Admin | `GET/PUT /api/admin/profil-sekolah` | 2 | 1 | 1 | 0 | 0 | 0 | `modul-15-profil-sekolah-admin.png` |
| 16. Portal Siswa & Wali | `GET/PUT /api/siswa/profil/{no}`, `GET /api/siswa/ringkasan/{no}`, `/tagihan/{no}`, `/laporan/{no}`, `/transaksi/{no}`, `/tabungan/{no}`, `POST /api/siswa/tabungan/topup-midtrans`, `/cek-status-topup`, `POST /api/siswa/pembayaran/buat-transaksi`, `/cek-status`, `/bayar-dengan-tabungan`, `/simulasi-bayar` | 13 | 3 | 3 | 0 | 0 | 0 | `modul-16-portal-siswa.png` |
| **Total** | **Seluruh rute `/api/*` di `routes/api.php`** | **95** | **31** | **31** | **0** | **0** | **0** | **16 berkas PNG** |

---

## 3. Audit Lanjutan & Perbaikan 4 Temuan Backend

Keempat temuan audit telah diinspeksi pada controller, middleware, model, dan skema database lalu diperbaiki serta diuji ulang dengan skenario positif dan negatif di `backend_api.cy.js`:

1. **`DELETE /api/admin/pengguna/{id}` (`app/Http/Controllers/Admin/AdminController.php`)**:
   - **Root Cause**: Ketika parameter `peran` tidak dikirim, kondisi `if ($request->peran === 'admin')` bernilai false dan jatuh ke blok `else` yang langsung memanggil `PendaftaranSiswaBaru::destroy($id)`, sehingga berisiko menghapus data pendaftar asli (`pendaftaran_siswa_baru`).
   - **Perbaikan**: Menambahkan `Validator::make` wajib untuk `peran` (`required|in:admin,siswa` -> HTTP `422` jika hilang/invalid), menjaga proteksi Admin utama `id = 1` (`400`), serta memakai `find()` + `404` jika akun admin atau siswa tidak ditemukan.
   - **Verifikasi Cypress**: `DELETE /api/admin/pengguna/1` tanpa `peran` dan dengan `peran=bukan_role` menghasilkan `422`; `DELETE /api/admin/pengguna/999999?peran=admin` menghasilkan `404`; `DELETE /api/admin/pengguna/1?peran=admin` menghasilkan `400`; data asli pendaftar `id = 1` (`REG-2026-7792`) tetap `200` dan utuh.

2. **`PUT /api/admin/pendaftaran/{id}/status` (`app/Http/Controllers/Admin/AdminController.php`)**:
   - **Root Cause**: Tidak ada validasi terhadap nilai ENUM kolom `status_pendaftaran` (`Menunggu Pembayaran`, `Menunggu Verifikasi`, `Diverifikasi`, `Jadwal Wawancara`, `Diterima`, `Ditolak`) dan menggunakan `findOrFail()`, sehingga nilai di luar ENUM atau ID tidak ditemukan melempar exception `500`.
   - **Perbaikan**: Menambahkan `Validator::make` untuk `status_pendaftaran` (`required|in:...` -> HTTP `422`) dan `catatan_admin` (`nullable|string|max:2000`), serta mengembalikan HTTP `404` jika pendaftar tidak ditemukan.
   - **Verifikasi Cypress**: Status valid `'Diverifikasi'` menghasilkan `200`; status invalid `'TerverifikasiTidakValid'` dan payload kosong `{}` menghasilkan `422`; ID `999999` menghasilkan `404`.

3. **`POST /api/admin/tagihan` (`app/Http/Controllers/Admin/AdminController.php`)**:
   - **Root Cause**: Tidak ada validasi request di awal `tambahTagihan`, sementara kolom database `periode_bulan`, `periode_tahun`, `kategori` (ENUM), `judul_tagihan`, dan `komponen_biaya` (string kode komponen `TarifController::KOMPONEN_TARIF`) langsung dipakai untuk query/insert, menyebabkan HTTP `500` ketika payload tidak lengkap atau bertipe array.
   - **Perbaikan**: Menambahkan `Validator::make` menyeluruh untuk `nomor_registrasi`, `kategori` (ENUM), `judul_tagihan`, `periode_bulan` (`integer|between:1,12`), `periode_tahun` (`integer|between:2020,2100`), `komponen_biaya` (`required|string|in:...`), `nominal` (`nullable|integer|min:1`), `tanggal_jatuh_tempo` (`nullable|date`), dan `keterangan` sebelum resolusi tarif.
   - **Verifikasi Cypress**: Payload tanpa `periode_bulan`/`komponen_biaya`, `periode_bulan: 13`, `komponen_biaya` berupa array, dan `kategori` di luar ENUM semuanya menghasilkan `422`; payload valid lengkap dengan siswa tidak terdaftar menghasilkan `404`; payload valid lengkap dengan tarif aktif menghasilkan `201`.

4. **`POST /api/siswa/pembayaran/bayar-dengan-tabungan` (`app/Http/Controllers/Siswa/SiswaDashboardController.php`)**:
   - **Root Cause**: Pengecekan otorisasi `pastikanAksesSiswaSah` dijalankan sebelum validasi payload wajib (sehingga payload kosong mengembalikan `403` bukan `422`), memakai `firstOrFail()` (berpotensi `500` jika tagihan/tabungan belum ada), dan tidak memverifikasi apakah `tagihan->nomor_registrasi` benar-benar cocok dengan `$noReg` serta akun siswa yang login (celah IDOR lintas tagihan).
   - **Perbaikan**: Memvalidasi payload wajib (`nomor_tagihan`, `nomor_registrasi`, dan opsional `nominal >= 1`) terlebih dahulu (`422`), lalu mengecek relasi sah terhadap `$noReg` (`403`), mengambil tagihan dengan aman (`404` jika tidak ada), memverifikasi kepemilikan tagihan terhadap `$tagihan->nomor_registrasi` (`403` jika milik siswa lain), mengecek status `Lunas` (`400`), dan memeriksa keberadaan serta kecukupan saldo tabungan (`400`).
   - **Verifikasi Cypress**: Payload kosong/kurang/nominal `0` menghasilkan `422`; `nomor_tagihan` tidak ditemukan untuk siswa sah menghasilkan `404`; percobaan mengakses/membayar tagihan milik siswa lain (`TAG-REG-REG-2026-7792-01`) menggunakan `nomor_registrasi` sendiri ataupun milik siswa lain keduanya ditolak dengan `403`.

---

## 4. Verifikasi Keamanan Database

- Seluruh pengujian mutasi (`POST`, `PUT`, `DELETE`) berjalan pada data uji terisolasi (termasuk transaksi Midtrans Sandbox `MIDTRANS_IS_PRODUCTION=false`).
- Data uji sementara pasca-pengujian telah dibersihkan, jumlah record seluruh tabel (`pendaftaran_siswa_baru: 9` termasuk `id=1 REG-2026-7792`, `data_siswa_aktif: 5`, `pengguna_admin: 1`, `tagihan_siswa: 21`, `tabungan_siswa: 41`, `transaksi_pembayaran_ppdb: 4`, `transaksi_pembayaran_tagihan: 21`, `transaksi_tabungan_siswa: 2`, `master_tarif_sekolah: 24`, `pengeluaran_sekolah: 8`, `kategori_pengeluaran: 10`, `testimoni: 5`, `pesan_kontak: 0`, `notifikasi_admin: 2`) terjaga utuh, dan tidak ada kredensial ataupun token JWT yang tercetak pada log maupun screenshot Cypress.
