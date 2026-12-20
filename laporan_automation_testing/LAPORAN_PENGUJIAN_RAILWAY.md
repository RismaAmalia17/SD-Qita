# Laporan Deployment & Automation Testing Online (Railway) — Website SD Qita Purwokerto

## 1. Informasi Deployment & Arsitektur Online
- **URL Publik Aplikasi:** `https://sd-qita-production.up.railway.app`
- **Project Railway:** `lovely-stillness` (Environment: `production`)
- **Repositori GitHub:** `https://github.com/RismaAmalia17/SD-Qita` (Branch: `main`)
- **Arsitektur 3 Service:**
  1. **`SD-Qita`** (`Dockerfile`, `railway.express.toml`) — Front End **React 19** (`dist/`) + **Express.js 5** API Gateway, dengan public HTTPS domain (`https://sd-qita-production.up.railway.app`) dan healthcheck `/api/health`.
  2. **`sdqita-laravel`** (`Dockerfile.laravel`, `railway.laravel.toml`) — Internal Business Logic **PHP 8.3 / Laravel 12** melalui Railway Private Networking (`sdqita-laravel.railway.internal:8000`), dilindungi middleware `VerifyInternalServiceMiddleware`, dilengkapi persistent volume pada `/var/www/html/storage/app`.
  3. **`MySQL`** (`mysql:9`) — Basis data `railway` pada private network (`mysql.railway.internal:3306`), berisi 31 tabel hasil impor dump `sd_qita_db` yang sudah disanitasi.

---

## 2. Verifikasi Konektivitas Sistem (`React -> Express -> Laravel -> MySQL`)
- `GET https://sd-qita-production.up.railway.app/api/health` → `200 OK`:
  - `sukses`: `true`
  - `environment`: `production`
  - `laravel_internal.status`: `connected` (`httpStatus: 200`, `latencyMs: 29-72`)
- `GET https://sd-qita-production.up.railway.app/api/profil-sekolah` → `200 OK` (`SD Qaryah Thayyibah Purwokerto`).
- `GET https://sd-qita-production.up.railway.app/api/testimoni` → `200 OK` (`5` data publik).
- `Referrer-Policy` header → `strict-origin-when-cross-origin` (tile peta OpenStreetMap di Leaflet berjalan normal tanpa error 403).

---

## 3. Rekapitulasi Pengujian Cypress.js pada URL Railway (`https://sd-qita-production.up.railway.app`)
- **Konfigurasi Runner:** `cypress.railway.config.mjs` (Cypress `16.5.0`, Chrome `159` headless, viewport `1366x768`)
- **Total Spec File:** `30` file (`16` Publik + `12` Portal Admin + `2` Backend API)
- **Total Skenario:** `175`
- **PASS:** `175`
- **FAIL:** `0`
- **Pass Rate:** `100.00%`
- **Total Durasi Pengujian:** `559.1` detik (`09:19`)
- **Screenshot Tersimpan:** `193` berkas PNG asli pada `cypress/screenshots_railway/`
- **Video Tersimpan:** pada `cypress/videos_railway/`

| Kategori | Jumlah Spec | Skenario | PASS | FAIL | Pass Rate | Durasi (detik) |
|---|---:|---:|---:|---:|---:|---:|
| Front End Publik (`01_publik`) | 16 | 72 | 72 | 0 | 100,00% | 138,9 |
| Front End Portal Admin (`02_admin`) | 12 | 69 | 69 | 0 | 100,00% | 306,5 |
| Back End REST API (`03_backend_api`) | 2 | 34 | 34 | 0 | 100,00% | 113,7 |
| **Total Keseluruhan** | **30** | **175** | **175** | **0** | **100,00%** | **559,1** |

### Rincian Hasil per Spec
| Spec | Tests | PASS | FAIL | Durasi (s) |
|---|---:|---:|---:|---:|
| `cypress/e2e/01_publik/beranda.cy.js` | 6 | 6 | 0 | 13,9 |
| `cypress/e2e/01_publik/daftar_guru.cy.js` | 5 | 5 | 0 | 11,6 |
| `cypress/e2e/01_publik/fasilitas.cy.js` | 4 | 4 | 0 | 6,6 |
| `cypress/e2e/01_publik/galeri_prestasi.cy.js` | 4 | 4 | 0 | 8,1 |
| `cypress/e2e/01_publik/kegiatan_sekolah.cy.js` | 4 | 4 | 0 | 7,3 |
| `cypress/e2e/01_publik/kontak.cy.js` | 2 | 2 | 0 | 3,5 |
| `cypress/e2e/01_publik/kurikulum.cy.js` | 5 | 5 | 0 | 8,0 |
| `cypress/e2e/01_publik/ppdb_bukti_pembayaran.cy.js` | 4 | 4 | 0 | 6,0 |
| `cypress/e2e/01_publik/ppdb_cek_status.cy.js` | 4 | 4 | 0 | 7,4 |
| `cypress/e2e/01_publik/ppdb_pembayaran.cy.js` | 6 | 6 | 0 | 11,0 |
| `cypress/e2e/01_publik/ppdb_pendaftaran.cy.js` | 4 | 4 | 0 | 10,5 |
| `cypress/e2e/01_publik/ppdb_status_pembayaran.cy.js` | 5 | 5 | 0 | 11,8 |
| `cypress/e2e/01_publik/profil_sekolah.cy.js` | 4 | 4 | 0 | 6,0 |
| `cypress/e2e/01_publik/program_unggulan.cy.js` | 5 | 5 | 0 | 7,5 |
| `cypress/e2e/01_publik/sejarah.cy.js` | 5 | 5 | 0 | 7,0 |
| `cypress/e2e/01_publik/visi_misi.cy.js` | 5 | 5 | 0 | 8,3 |
| `cypress/e2e/02_admin/dashboard_admin.cy.js` | 5 | 5 | 0 | 12,4 |
| `cypress/e2e/02_admin/laporan_admin.cy.js` | 4 | 4 | 0 | 20,5 |
| `cypress/e2e/02_admin/login_admin.cy.js` | 6 | 6 | 0 | 15,9 |
| `cypress/e2e/02_admin/master_tarif_admin.cy.js` | 8 | 8 | 0 | 40,4 |
| `cypress/e2e/02_admin/pendaftaran_admin.cy.js` | 3 | 3 | 0 | 18,3 |
| `cypress/e2e/02_admin/pengeluaran_admin.cy.js` | 9 | 9 | 0 | 55,9 |
| `cypress/e2e/02_admin/pengguna_admin.cy.js` | 10 | 10 | 0 | 44,6 |
| `cypress/e2e/02_admin/profil_sekolah_admin.cy.js` | 3 | 3 | 0 | 14,8 |
| `cypress/e2e/02_admin/siswa_admin.cy.js` | 6 | 6 | 0 | 26,8 |
| `cypress/e2e/02_admin/tabungan_admin.cy.js` | 4 | 4 | 0 | 15,5 |
| `cypress/e2e/02_admin/transaksi_admin.cy.js` | 8 | 8 | 0 | 25,4 |
| `cypress/e2e/02_admin/wawancara_admin.cy.js` | 3 | 3 | 0 | 20,3 |
| `cypress/e2e/03_backend_api/backend_api.cy.js` | 31 | 31 | 0 | 107,5 |
| `cypress/e2e/03_backend_api/express_gateway.cy.js` | 3 | 3 | 0 | 6,2 |

---

## 4. Rekapitulasi Pengujian Postman / Newman pada URL Railway
- **Collection:** `postman/SD_Qita_Express_API.postman_collection.json`
- **Environment:** `postman/SD_Qita_Railway_Environment.postman_environment.json`
- **Laporan JSON:** `postman/results/newman-railway-report.json`
- **Requests:** `34` executed, `0` failed
- **Test Scripts:** `34` executed, `0` failed
- **Assertions:** `47` executed, `0` failed (**`100,00%` pass rate**)
- **Durasi Total:** `17.2s` (`17.250 ms`), rata-rata respons `425ms` (`min: 276ms`, `max: 1252ms`)

---

## 5. Analisis Kendala & Perbaikan Selama Deployment dan Pengujian
1. **Native Binding Linux pada Vite/Rolldown (`Cannot find module '@rolldown/binding-linux-x64-musl'`):**
   - *Penyebab:* `package-lock.json` lama dibuat di Windows tanpa entri opsional Linux serta `node:22-alpine` memakai `musl`.
   - *Solusi:* Regenerasi `package-lock.json` lintas platform, ganti base image menjadi `node:22-bookworm-slim` (glibc), gunakan `npm ci --include=optional`, dan pertahankan `CYPRESS_INSTALL_BINARY=0`.
2. **Konflik Apache MPM & Direktori `resources/views` pada `Dockerfile.laravel`:**
   - *Penyebab:* Lebih dari satu modul MPM Apache aktif bersamaan (`AH00534`) dan folder kosong `resources/views` tidak ikut di Git.
   - *Solusi:* Aktifkan hanya `mpm_prefork` dan buat `resources/views` dalam image Docker Laravel.
3. **Pemblokiran Tile Peta OpenStreetMap (HTTP 403) di Railway:**
   - *Penyebab:* Default `helmet()` mengirim `Referrer-Policy: no-referrer`.
   - *Solusi:* Konfigurasi `referrerPolicy: { policy: 'strict-origin-when-cross-origin' }` di `app.js`.
4. **Kegagalan Awal 3 Skenario Cypress di Lingkungan Online:**
   - `pengeluaran_admin.cy.js`: Batas bawaan `upload_max_filesize=2M` di PHP menolak file uji `>5 MB` sebelum validasi Laravel berjalan → diperbarui ke `10M` (`post_max_size=12M`) di `Dockerfile.laravel`.
   - `laporan_admin.cy.js`: File `.xls` lama di `cypress/downloads` menyebabkan Chrome menyimpan file unduhan baru dengan sufiks `(1)` → direktori unduhan dibersihkan sebelum eksekusi.
   - `galeri_prestasi.cy.js`: Assertion visibility pada kartu bawah sebelum viewport digulir → ditambahkan `scrollIntoView()` sebelum pemeriksaan elemen kartu.
