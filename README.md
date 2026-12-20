# Website Resmi & Portal Administrasi SD Qita Purwokerto

Portal resmi, sistem Penerimaan Peserta Didik Baru (PPDB) daring, Portal Admin, dan Portal Siswa/Wali Murid **SD Qaryah Thayyibah Purwokerto (SD Qita)**.

Aplikasi ini menerapkan **arsitektur hybrid terintegrasi**:

```text
React.js (Vite :5173)  ──▶  Express.js API Gateway (:5000)  ──▶  Laravel 12 / PHP (:8000)  ──▶  MySQL (sd_qita_db :3306)
```

---

## Arsitektur Sistem

1. **Front End — React 19 + Vite (`http://localhost:5173`)**
   - Menampilkan seluruh halaman publik, form PPDB, Portal Siswa/Wali, dan Portal Admin.
   - Seluruh panggilan API menggunakan jalur `/api/*` yang diteruskan oleh proxy Vite (`vite.config.js`) menuju **Express.js (`http://127.0.0.1:5000`)**.
2. **Back End API Utama — Express.js (`http://127.0.0.1:5000`)**
   - Pintu utama REST API bagi React.js (`app.js`, `server.js`, dan modul di `backend/`).
   - Menangani keamanan header (`helmet`), CORS, request logging (`morgan`), validasi payload (`backend/middleware/validateRequest.js`), autentikasi & otorisasi JWT HS256 (`backend/middleware/authJwt.js`), unggah berkas `multipart/form-data` (`multer`), penanganan galat terpusat (`backend/middleware/errorHandler.js`), health check (`/api/health`), dan penerusan permintaan ke layanan internal PHP/Laravel melalui `backend/services/laravelClient.js`.
3. **Backend Business Logic — PHP 8.2 / Laravel 12 (`http://127.0.0.1:8000`)**
   - Mempertahankan seluruh logika bisnis PHP yang sudah berjalan: PPDB, perhitungan tarif reguler & inklusi, tagihan siswa, transaksi Midtrans Sandbox, tabungan siswa, pengeluaran sekolah, dan laporan administrasi.
   - Endpoint internal Laravel dilindungi oleh middleware `VerifyInternalServiceMiddleware` (`X-Internal-Service-Key`) sehingga hanya dapat dipanggil melalui **Express.js API Gateway** (kecuali `/api/midtrans-webhook` untuk callback Midtrans).
4. **Basis Data — MySQL (`sd_qita_db`)**
   - Menyimpan seluruh tabel profil, pendaftaran PPDB, wawancara, siswa aktif, pengguna admin, tagihan, transaksi, tabungan, master tarif, dan pengeluaran sekolah.

---

## Struktur Direktori Utama

```text
Website SD Qita/
├── app.js                         # Aplikasi utama Express.js (middleware, health check, mount router)
├── server.js                      # Entry point HTTP server Express.js (port 5000)
├── vite.config.js                 # Konfigurasi Vite & proxy /api -> http://127.0.0.1:5000
├── package.json                   # Dependency React, Express.js, Cypress & script dev
├── composer.json                  # Dependency PHP & Laravel 12
├── backend/
│   ├── config/
│   │   └── env.js                 # Konfigurasi environment Express & Laravel internal URL
│   ├── middleware/
│   │   ├── authJwt.js             # Verifikasi JWT HS256 & RBAC (umum / admin / siswa)
│   │   ├── errorHandler.js        # Penanganan 404 JSON & galat terpusat
│   │   └── validateRequest.js     # Validasi payload input di lapisan Express.js
│   ├── routes/
│   │   ├── authRoutes.js          # Endpoint login, profil sesi & logout
│   │   ├── publicRoutes.js        # Endpoint informasi publik, PPDB, testimoni, kontak & webhook
│   │   ├── adminRoutes.js         # Endpoint Portal Admin (/api/admin/*)
│   │   └── siswaRoutes.js         # Endpoint Portal Siswa/Wali (/api/siswa/*)
│   └── services/
│       └── laravelClient.js       # Bridge HTTP internal Express -> Laravel (JSON, FormData, Binary)
├── app/                           # Controller, Middleware, Model & Service PHP/Laravel
│   └── Http/Middleware/
│       ├── JwtAuthMiddleware.php
│       └── VerifyInternalServiceMiddleware.php
├── routes/
│   └── api.php                    # Definisi seluruh rute layanan internal PHP/Laravel
├── resources/js/                  # Source code Front End React.js
│   └── services/
│       ├── layananApi.js
│       ├── layananAdmin.js
│       └── layananDasborSiswa.js
└── cypress/                       # Automation Testing Front End & Back End (Cypress 16.5.0)
    └── e2e/
        ├── 01_publik/             # 16 file uji halaman publik & alur PPDB
        ├── 02_admin/              # 12 file uji Portal Admin
        └── 03_backend_api/        # Pengujian REST API Express.js & arsitektur gateway
```

---

## Prasyarat & Instalasi

1. **MySQL / MariaDB** berjalan di port `3306` dengan database `sd_qita_db`.
2. **PHP `>= 8.2`** & **Composer** (dependency Laravel tersedia di `vendor/`).
3. **Node.js `>= 18`** & **npm**.
4. Instal dependency Node.js (jika belum terpasang):
   ```bash
   npm install
   ```
5. Salin `.env.example` menjadi `.env` (jika belum ada) dan pastikan variabel berikut terisi:
   ```env
   EXPRESS_PORT=5000
   LARAVEL_INTERNAL_URL=http://127.0.0.1:8000
   LARAVEL_API_URL=http://127.0.0.1:8000/api
   INTERNAL_SERVICE_KEY=sd_qita_internal_gateway_2026
   JWT_SECRET=<sama_dengan_laravel>
   ```

---

## Cara Menjalankan Server

### Menjalankan Seluruh Server Sekaligus
```bash
npm run dev
```
Perintah ini menjalankan 3 proses sekaligus melalui `concurrently`:
- **Laravel Internal Service:** `http://127.0.0.1:8000`
- **Express.js API Gateway:** `http://127.0.0.1:5000`
- **React + Vite Frontend:** `http://localhost:5173`

### Menjalankan Terpisah (Opsional)
- **Laravel saja:** `npm run dev:laravel`
- **Express.js saja:** `npm run dev:express`
- **React/Vite saja:** `npm run dev:frontend`

---

## Pemeriksaan Health Check & Daftar Endpoint Express.js

- `GET /api/health` — Memeriksa status Express.js serta konektivitas ke layanan internal Laravel + MySQL.
- **Auth & Session (`/api`)**: `POST /login`, `POST /login-terpadu`, `POST /login-admin`, `POST /login-siswa`, `GET /profil`, `POST /logout`, beserta alias `/api/auth/*`.
- **Publik & PPDB (`/api` & `/api/umum/*`)**: `profil-sekolah`, `program-unggulan`, `persyaratan-pendaftaran`, `informasi-wawancara`, `pendaftaran-siswa-baru`, `cek-status-pendaftaran/:nomorRegistrasi`, `tagihan-pembayaran/:nomorRegistrasi`, `bukti-pembayaran/:nomorRegistrasi`, `bayar-charge/:nomorRegistrasi`, `pesan-kontak`, `testimoni`, dan `POST /midtrans-webhook`.
- **Portal Admin (`/api/admin/*`)**: `statistik-dasbor`, `pendaftaran`, `wawancara`, `siswa`, `pengguna`, `tagihan`, `transaksi`, `laporan`, `tabungan`, `profil-sekolah`, `master-tarif`, `tarif-siswa/:nomorRegistrasi`, `siswa-inklusi`, `kategori-inklusi`, `notifikasi`, `pengeluaran`, `pengeluaran-kategori`, `pengeluaran-laporan`.
- **Portal Siswa (`/api/siswa/*`)**: `profil/:nomorRegistrasi`, `ringkasan/:nomorRegistrasi`, `tagihan/:nomorRegistrasi`, `laporan/:nomorRegistrasi`, `transaksi/:nomorRegistrasi`, `tabungan/:nomorRegistrasi`, `tabungan/topup-midtrans`, `tabungan/cek-status-topup`, `pembayaran/buat-transaksi`, `pembayaran/cek-status`, `pembayaran/bayar-dengan-tabungan`, `pembayaran/simulasi-bayar`.

---

## Menjalankan Automation Testing (Cypress.js)

Pastikan MySQL serta ketiga server (`npm run dev`) sudah berjalan, lalu jalankan:

- **Mode interaktif (GUI):**
  ```bash
  npx cypress open
  ```
- **Pengujian Back End Express.js & Gateway:**
  ```bash
  npx cypress run --browser chrome --spec "cypress/e2e/03_backend_api/*.cy.js"
  ```
- **Pengujian Front End Publik:**
  ```bash
  npx cypress run --browser chrome --spec "cypress/e2e/01_publik/*.cy.js"
  ```
- **Pengujian Front End Portal Admin:**
  ```bash
  npx cypress run --browser chrome --spec "cypress/e2e/02_admin/*.cy.js"
  ```

---

## Panduan Deployment ke Railway (3 Service)

Arsitektur produksi di Railway mempertahankan seluruh komponen:
1. **Service 1 (`sdqita-web-express`) — React Build + Express.js API Gateway**
   - Konfigurasi referensi: `railway.express.toml` (`Dockerfile`, `healthcheckPath = "/api/health"`).
   - Aktifkan **Generate Domain** agar mendapatkan URL HTTPS publik.
   - Environment Variables Service 1:
     - `NODE_ENV=production`
     - `LARAVEL_INTERNAL_URL=http://${{sdqita-laravel.RAILWAY_PRIVATE_DOMAIN}}:8000`
     - `INTERNAL_SERVICE_KEY=<sama_dengan_service_2>`
     - `JWT_SECRET=<sama_dengan_service_2>`
     - `FRONTEND_URL=https://${{RAILWAY_PUBLIC_DOMAIN}}`
2. **Service 2 (`sdqita-laravel`) — Internal Business Logic PHP 8.3 / Laravel 12**
   - Config-as-code: `railway.laravel.toml` (`Dockerfile.laravel`, `healthcheckPath = "/up"`).
   - **Jangan** aktifkan Public Networking/Domain (akses hanya lewat Private Networking dari Service 1).
   - Pasang **Railway Volume** pada `/var/www/html/storage/app` untuk bukti pengeluaran agar persisten.
   - Environment Variables Service 2:
     - `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY=<key>`, `APP_LOCALE=id`
     - `DB_CONNECTION=mysql`
     - `DB_HOST=${{MySQL.MYSQLHOST}}`, `DB_PORT=${{MySQL.MYSQLPORT}}`, `DB_DATABASE=${{MySQL.MYSQLDATABASE}}`, `DB_USERNAME=${{MySQL.MYSQLUSER}}`, `DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}`
     - `INTERNAL_SERVICE_KEY=<sama_dengan_service_1>`
     - `JWT_SECRET=<sama_dengan_service_1>`
     - `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_SIGNATURE_KEY`, `MIDTRANS_MERCHANT_ID`, `MIDTRANS_IS_PRODUCTION=false`
3. **Service 3 (`MySQL`) — Railway MySQL**
   - Gunakan TCP Proxy / URL koneksi MySQL Railway hanya saat impor awal dump SQL lokal (`database/exports/sd_qita_db_railway.sql`, file ini otomatis diabaikan `.gitignore` agar aman).
   - Jangan jalankan `php artisan migrate:fresh`.

---

## Pengujian Postman Collection & Newman

File Postman tersedia di folder `postman/`:
- `postman/SD_Qita_Express_API.postman_collection.json`
- `postman/SD_Qita_Railway_Environment.postman_environment.json`

Menjalankan melalui Newman setelah URL Railway aktif:
```bash
newman run postman/SD_Qita_Express_API.postman_collection.json \
  -e postman/SD_Qita_Railway_Environment.postman_environment.json \
  --env-var "base_url=https://<DOMAIN-RAILWAY-ANDA>.up.railway.app" \
  --env-var "admin_password=<PASSWORD_ADMIN>" \
  --env-var "siswa_password=<PASSWORD_SISWA>"
```

Menjalankan Cypress terhadap URL Railway:
```bash
CYPRESS_BASE_URL=https://<DOMAIN-RAILWAY-ANDA>.up.railway.app \
npx cypress run --browser chrome --spec "cypress/e2e/03_backend_api/*.cy.js"
```
