# Rencana Pengujian End-to-End (Cypress) — Website SD Qita Purwokerto

## 1. Lingkungan Pengujian
- **Frontend**: `http://localhost:5173` (Vite + React Router)
- **Backend API**: `http://127.0.0.1:8000/api` (Laravel PHP, diproxy via Vite `/api`)
- **Database**: MySQL `sd_qita_db`
- **Payment Gateway**: Midtrans Sandbox (`MIDTRANS_IS_PRODUCTION=false`)

## 2. Struktur Folder Pengujian
```
cypress/
├── e2e/
│   ├── 01_publik/       # Website Publik & PPDB (17 halaman)
│   ├── 02_admin/        # Portal Admin (Login + 12 modul)
│   ├── 03_siswa/        # Portal Orang Tua / Siswa (Login + 6 modul)
│   └── 04_integrasi/    # Alur lintas fitur & end-to-end
├── fixtures/            # Data uji terisolasi (prefix [CYPRESS-TEST])
└── support/
    ├── commands.js      # Custom commands (loginAdminApi, loginSiswaApi, bersihkanSesi)
    └── e2e.js
```

## 3. Tahapan Pelaksanaan (Bertahap per Halaman)
1. **Tahap 1**: Persiapan & konfigurasi Cypress (**SELESAI**).
2. **Tahap 2**: Login & Autentikasi (`/login` — Admin, Orang Tua, validasi error, proteksi route).
3. **Tahap 3**: Dashboard Admin (`/admin/dashboard`).
4. **Tahap 4**: Seluruh modul Portal Admin satu per satu (`pendaftaran`, `wawancara`, `siswa`, `pengguna`, `tagihan`, `master-tarif`, `transaksi`, `pengeluaran`, `laporan`, `tabungan`, `profil-sekolah`).
5. **Tahap 5**: Seluruh modul Portal Orang Tua/Siswa (`dashboard`, `tagihan`, `riwayat`, `laporan`, `tabungan`, `profil`).
6. **Tahap 6**: Seluruh halaman Website Publik & PPDB.
7. **Tahap 7**: Pengujian Integrasi Antarfitur (PPDB → Siswa → Tarif → Tagihan → Midtrans Sandbox/Tabungan → Notifikasi & Laporan Admin; Pengeluaran ↔ Laporan Admin).
8. **Tahap 8**: Rekapitulasi akhir hasil pengujian.

## 4. Aturan Keamanan Data
- Semua data uji yang dibuat oleh Cypress wajib diberi prefix `[CYPRESS-TEST]` dan dibersihkan/diarsipkan setelah skenario selesai agar tidak mengotori data utama.
- Pengujian pembayaran online hanya menggunakan Midtrans Sandbox.
- Tidak menampilkan password atau JWT token pada laporan hasil pengujian.
