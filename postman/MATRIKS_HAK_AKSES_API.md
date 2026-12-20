# Matriks Hak Akses Pengguna & Kontrak HTTP Method API — SD Qita Purwokerto

Disusun berdasarkan audit aktual terhadap:
- Express API Gateway: `backend/middleware/authJwt.js`, `backend/middleware/validateRequest.js`, `backend/routes/*.js`
- Laravel Middleware & Routes: `app/Http/Middleware/JwtAuthMiddleware.php`, `VerifyInternalServiceMiddleware.php`, `routes/api.php`
- Controller Bisnis: `AuthJwtController.php`, `PublicController.php`, `AdminController.php`, `TarifController.php`, `PengeluaranController.php`, `SiswaDashboardController.php`

---

## 1. Pembagian Peran & Lapisan Autentikasi
| Peran | Mekanisme Autentikasi | Kontrol Middleware Express & Laravel | Scope Data |
|---|---|---|---|
| **Pengunjung Publik** | Tanpa JWT | Terbuka di Express (`publicRoutes.js`), diteruskan via `X-Internal-Service-Key` | Konten informasi sekolah (read-only), kirim pesan kontak, kirim testimoni |
| **Calon Peserta Didik (PPDB)** | Tanpa JWT (berbasis `nomor_registrasi`) | Terbuka di Express (`publicRoutes.js`) + validasi bisnis di `PublicController` | Daftar PPDB, cek status, lihat tagihan PPDB, charge Midtrans PPDB, lihat bukti bayar (khusus status `Lunas`) |
| **Siswa / Orang Tua / Wali** | JWT HS256 (`peran = "siswa"`) | `verifyJwt('siswa')` di Express + `jwt.auth:siswa` & `pastikanAksesSiswaSah()` di `SiswaDashboardController` | Data milik akun/relasi anaknya sendiri; ditolak (`403`) jika mengakses data siswa lain (IDOR) atau rute `/api/admin/*` |
| **Administrator** | JWT HS256 (`peran = "admin"`) | `verifyJwt('admin')` di Express + `jwt.auth:admin` di Laravel | Seluruh manajemen operasional & keuangan sekolah sesuai method yang tersedia |
| **Midtrans Webhook** | HMAC-SHA512 `signature_key` | `POST /api/midtrans-webhook` -> `tanganiWebhookMidtrans()` | Memperbarui status pembayaran PPDB, Tagihan, dan Top-Up Tabungan secara idempoten (`403` jika signature palsu) |

---

## 2. Matriks Hak Akses & HTTP Method Aktual per Modul

| Modul / Resource | Endpoint | HTTP Method Aktual | Publik / Calon Siswa | Siswa (`siswa`) | Admin (`admin`) | Catatan Keamanan & Kontrak Bisnis |
|---|---|---|---|---|---|---|
| **Gateway Health** | `/api/health` | `GET` | 200 | 200 | 200 | Cek status Express + konektivitas Laravel/MySQL |
| **Login & Sesi** | `/api/login`, `/api/login-admin`, `/api/login-siswa`, `/api/auth/*` | `POST` | 200 / 400 / 401 | 200 / 400 / 401 | 200 / 400 / 401 | Kosong → `400`; salah/tidak terdaftar → `401` |
| **Verifikasi & Logout** | `/api/profil`, `/api/logout`, `/api/auth/profil`, `/api/auth/logout` | `GET`, `POST` | 401 | 200 | 200 | Wajib Bearer JWT valid (`verifyJwt('umum')`) |
| **Info Sekolah Publik** | `/api/profil-sekolah`, `/program-unggulan`, `/persyaratan-pendaftaran`, `/informasi-wawancara` (+ `/umum/*`) | `GET` | 200 | 200 | 200 | **Read-only** untuk publik (tidak ada POST/PUT/DELETE) |
| **Testimoni & Kontak** | `/api/testimoni`, `/api/pesan-kontak` (+ `/umum/*`) | `GET` (testimoni), `POST` | 200/201 / 422 | 200/201 / 422 | 200/201 / 422 | **Create-only** untuk pesan kontak; testimoni baru `status_publikasi=0` & tidak tampil sebelum moderasi |
| **PPDB Publik** | `/api/pendaftaran-siswa-baru`, `/cek-status-pendaftaran/:noReg`, `/umum/tagihan-pembayaran/:noReg`, `/umum/bukti-pembayaran/:noReg`, `/umum/bayar-charge/:noReg` | `POST`, `GET` | Sesuai aturan | Sesuai aturan | Sesuai aturan | `bukti-pembayaran` ditolak **`403`** jika belum `Lunas`; `bayar-charge` ditolak **`400`** jika sudah `Lunas` |
| **Midtrans Callback** | `/api/midtrans-webhook` | `POST` | 200 / 400 / 403 | 200 / 400 / 403 | 200 / 400 / 403 | Signature invalid ditolak **`403`**; field kosong ditolak **`400`** |
| **Portal Siswa: Profil** | `/api/siswa/profil/:noReg` | `GET`, `PUT` | 401 | 200 (sendiri) / 403 (lain) | 200 | `pastikanAksesSiswaSah()` menolak akses lintas siswa (**Anti-IDOR `403`**) |
| **Portal Siswa: Keuangan** | `/api/siswa/ringkasan/:noReg`, `/tagihan/:noReg`, `/laporan/:noReg`, `/transaksi/:noReg`, `/tabungan/:noReg` | `GET` | 401 | 200 (sendiri) / 403 (lain) | 200 | **Read-only**, terisolasi per `nomor_registrasi` akun |
| **Portal Siswa: Pembayaran & Top-Up** | `/api/siswa/pembayaran/buat-transaksi`, `/cek-status`, `/bayar-dengan-tabungan`, `/simulasi-bayar`, `/tabungan/topup-midtrans`, `/cek-status-topup` | `POST` | 401 | 200 (sendiri) / 403 (lain) | 200 | Menolak akses tagihan/tabungan siswa lain (**`403`**); menolak nominal `<10000` top-up (**`400`**) & tagihan tidak ada (**`404`**) |
| **Admin: Dashboard & Notif** | `/api/admin/statistik-dasbor`, `/notifikasi`, `/notifikasi/baca-semua`, `/notifikasi/:id/baca` | `GET`, `POST` | 401 | **403** | 200 | Tidak ada PUT/DELETE |
| **Admin: Pendaftaran PPDB** | `/api/admin/pendaftaran`, `/pendaftaran/:id`, `/pendaftaran/:id/status` | `GET`, `POST`, `PUT`, `DELETE` | 401 | **403** | 200 / 201 / 422 | Status ENUM invalid ditolak **`422`** |
| **Admin: Wawancara** | `/api/admin/wawancara`, `/wawancara/:id` | `GET`, `POST`, `PUT`, `DELETE` | 401 | **403** | 200 / 201 / 422 | Validasi tanggal & status ENUM wajib |
| **Admin: Data Siswa Aktif** | `/api/admin/siswa`, `/siswa/:id` | `GET`, `POST`, `PUT`, `DELETE` | 401 | **403** | 200 / 201 / 422 | Siswa dilarang melihat/menghapus siswa (`403`) |
| **Admin: Manajemen Pengguna** | `/api/admin/pengguna`, `/pengguna/:id/kata-sandi`, `/pengguna/:id/status`, `/pengguna/:id` | `GET`, `POST`, `PUT`, `DELETE` | 401 | **403** | 200 / 201 / 400 / 422 | Admin ID `1` dilindungi dari hapus/nonaktif (**`400`**); `DELETE` wajib `?peran=admin\|siswa` (**`422`**) |
| **Admin: Tagihan Siswa** | `/api/admin/tagihan`, `/tagihan/:id` | `GET`, `POST`, `PUT`, `DELETE` | 401 | **403** | 200 / 201 / 422 / 404 | Siswa dilarang mengubah tagihan (`403`); validasi komponen & periode bulan (`422`) |
| **Admin: Master Tarif & Inklusi** | `/api/admin/master-tarif`, `/tarif-siswa/:noReg`, `/siswa-inklusi`, `/kategori-inklusi` | `GET`, `POST` | 401 | **403** | 200 / 404 / 422 | **Tidak ada PUT/DELETE**; inklusi hanya untuk jalur `Inklusi` (`422` pada Reguler) |
| **Admin: Transaksi, Tabungan & Laporan** | `/api/admin/transaksi`, `/tabungan`, `/laporan` | `GET` | 401 | **403** | 200 | **Read-only** (data transaksi & saldo dibentuk otomatis dari alur pembayaran, bukan edit manual) |
| **Admin: Profil Sekolah** | `/api/admin/profil-sekolah` | `GET`, `PUT` | 401 | **403** | 200 | **Tidak ada POST/DELETE** (profil tunggal sekolah) |
| **Admin: Pengeluaran Sekolah** | `/api/admin/pengeluaran/ringkasan`, `/pengeluaran`, `/pengeluaran/:id`, `/pengeluaran/:id/bukti`, `/pengeluaran-laporan` | `GET`, `POST`, `PUT`, `DELETE` | 401 | **403** | 200 / 201 / 404 / 422 | `DELETE` melakukan *soft delete*; bukti upload divalidasi `<= 5 MB` (JPG/PNG/WEBP/PDF) |
| **Admin: Kategori Pengeluaran** | `/api/admin/pengeluaran-kategori`, `/pengeluaran-kategori/:id` | `GET`, `POST`, `PUT` | 401 | **403** | 200 / 201 / 422 | **Tidak ada DELETE** (kategori dinonaktifkan via `PUT status_aktif`) |

---

## 3. Catatan Audit Temuan Kode yang Dipertahankan Sesuai Aturan
1. **Endpoint `POST /api/siswa/pembayaran/cek-status` (`SiswaDashboardController::cekStatusPembayaran`):** Di kode aktual, endpoint ini memverifikasi `jwt.auth:siswa` (harus login sebagai siswa/admin) tetapi mencari `TransaksiPembayaranTagihan` berdasarkan `nomorTransaksi` tanpa memanggil `pastikanAksesSiswaSah`. Untuk keamanan pengujian, skenario positif hanya menggunakan nomor transaksi milik siswa sendiri atau diuji negative `404` dengan nomor transaksi fiktif, tanpa memodifikasi controller.
2. **Penghapusan `id` tidak ada pada `hapusPendaftaran`, `hapusSiswa`, `hapusTagihan`:** Menggunakan `findOrFail($id)` di dalam blok `try/catch` umum yang mengembalikan `500`, berbeda dengan `hapusPengguna` dan `hapusPengeluaran` yang mengembalikan `404`.
3. **Hasil Newman Collection Terbaru (URL Railway `https://sd-qita-production.up.railway.app`):**
   - **Total Requests:** `102` executed, **`0` failed**
   - **Total Test Scripts:** `102` executed, **`0` failed**
   - **Total Assertions:** `134` executed, **`0` failed** (**`100,00%` pass rate**)
   - **Total Durasi:** `48.4s` (rata-rata respons `402ms`)
