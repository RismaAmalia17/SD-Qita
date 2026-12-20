<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\PengeluaranController;
use App\Http\Controllers\Admin\TarifController;
use App\Http\Controllers\Auth\AuthJwtController;
use App\Http\Controllers\Public\PublicController;
use App\Http\Controllers\Siswa\SiswaDashboardController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes — Sistem Informasi SD Qita (100% Laravel PHP)
|--------------------------------------------------------------------------
*/

// Webhook Notifikasi Pembayaran Midtrans (Otomatis, Validasi Signature & Idempoten — dapat diakses dari Midtrans/Express)
Route::post('/midtrans-webhook', [PublicController::class, 'tanganiWebhookMidtrans']);

Route::middleware(['internal.gateway'])->group(function () {
// =========================================================================
// 1. RUTE AUTENTIKASI PUBLIK (SATU PINTU DENGAN KEAMANAN JWT)
// =========================================================================
Route::post('/login', [AuthJwtController::class, 'loginTerpadu']);
Route::post('/login-terpadu', [AuthJwtController::class, 'loginTerpadu']);
Route::post('/login-admin', [AuthJwtController::class, 'loginTerpadu']);
Route::post('/login-siswa', [AuthJwtController::class, 'loginTerpadu']);

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthJwtController::class, 'loginTerpadu']);
    Route::post('/login-terpadu', [AuthJwtController::class, 'loginTerpadu']);
    Route::post('/login-admin', [AuthJwtController::class, 'loginTerpadu']);
    Route::post('/login-siswa', [AuthJwtController::class, 'loginTerpadu']);
});

// =========================================================================
// 2. RUTE PUBLIK WEBSITE & PPDB
// =========================================================================
Route::get('/profil-sekolah', [PublicController::class, 'ambilProfilSekolah']);
Route::get('/program-unggulan', [PublicController::class, 'ambilProgramUnggulan']);
Route::get('/persyaratan-pendaftaran', [PublicController::class, 'ambilPersyaratan']);
Route::get('/informasi-wawancara', [PublicController::class, 'ambilInformasiWawancara']);
Route::post('/pendaftaran-siswa-baru', [PublicController::class, 'kirimPendaftaran']);
Route::get('/cek-status-pendaftaran/{nomorRegistrasi}', [PublicController::class, 'periksaStatusPendaftaran']);
Route::post('/pesan-kontak', [PublicController::class, 'kirimPesanKontak']);
Route::get('/testimoni', [PublicController::class, 'ambilTestimoni']);
Route::post('/testimoni', [PublicController::class, 'kirimTestimoni']);

Route::prefix('umum')->group(function () {
    Route::get('/profil-sekolah', [PublicController::class, 'ambilProfilSekolah']);
    Route::get('/program-unggulan', [PublicController::class, 'ambilProgramUnggulan']);
    Route::get('/persyaratan-pendaftaran', [PublicController::class, 'ambilPersyaratan']);
    Route::get('/informasi-wawancara', [PublicController::class, 'ambilInformasiWawancara']);
    Route::post('/pendaftaran-siswa-baru', [PublicController::class, 'kirimPendaftaran']);
    Route::get('/cek-status-pendaftaran/{nomorRegistrasi}', [PublicController::class, 'periksaStatusPendaftaran']);
    Route::get('/tagihan-pembayaran/{nomorRegistrasi}', [PublicController::class, 'ambilTagihanPembayaran']);
    Route::get('/bukti-pembayaran/{nomorRegistrasi}', [PublicController::class, 'ambilBuktiPembayaran']);
    Route::post('/bayar-charge/{nomorRegistrasi}', [PublicController::class, 'bayarChargePpdb']);
    Route::post('/pesan-kontak', [PublicController::class, 'kirimPesanKontak']);
    Route::get('/testimoni', [PublicController::class, 'ambilTestimoni']);
    Route::post('/testimoni', [PublicController::class, 'kirimTestimoni']);
});

// Rute webhook berada di luar grup internal.gateway (lihat bagian atas file)

// =========================================================================
// 3. RUTE TERPROTEKSI JWT (SESI PENGGUNA UMUM)
// =========================================================================
Route::middleware(['jwt.auth:umum'])->group(function () {
    Route::get('/profil', [AuthJwtController::class, 'verifikasiSesi']);
    Route::post('/logout', [AuthJwtController::class, 'logout']);
    Route::get('/auth/profil', [AuthJwtController::class, 'verifikasiSesi']);
    Route::post('/auth/logout', [AuthJwtController::class, 'logout']);
});

// =========================================================================
// 4. PORTAL PENGELOLA (ADMIN ROLE-BASED ACCESS CONTROL)
// =========================================================================
Route::prefix('admin')->middleware(['jwt.auth:admin'])->group(function () {
        // 1. Dashboard Utama
        Route::get('/statistik-dasbor', [AdminController::class, 'ambilStatistikDasbor']);

        // 2. Pendaftaran Siswa Baru (PPDB)
        Route::get('/pendaftaran', [AdminController::class, 'ambilDaftarPendaftaran']);
        Route::post('/pendaftaran', [AdminController::class, 'tambahPendaftaran']);
        Route::get('/pendaftaran/{id}/dokumen/{jenis}', [AdminController::class, 'unduhDokumenPendaftaran']);
        Route::put('/pendaftaran/{id}', [AdminController::class, 'perbaruiPendaftaran']);
        Route::put('/pendaftaran/{id}/status', [AdminController::class, 'perbaruiStatusPendaftaran']);
        Route::delete('/pendaftaran/{id}', [AdminController::class, 'hapusPendaftaran']);

        // 3. Wawancara & Observasi
        Route::get('/wawancara', [AdminController::class, 'ambilDaftarWawancara']);
        Route::post('/wawancara', [AdminController::class, 'tambahJadwalWawancara']);
        Route::put('/wawancara/{id}', [AdminController::class, 'perbaruiJadwalWawancara']);
        Route::delete('/wawancara/{id}', [AdminController::class, 'hapusJadwalWawancara']);

        // 4. Data Siswa Aktif
        Route::get('/siswa', [AdminController::class, 'ambilDaftarSiswa']);
        Route::post('/siswa', [AdminController::class, 'tambahSiswa']);
        Route::put('/siswa/{id}', [AdminController::class, 'perbaruiSiswa']);
        Route::delete('/siswa/{id}', [AdminController::class, 'hapusSiswa']);

        // 5. Manajemen Pengguna & Akun
        Route::get('/pengguna', [AdminController::class, 'ambilDaftarPengguna']);
        Route::post('/pengguna', [AdminController::class, 'tambahPengguna']);
        Route::put('/pengguna/{id}/kata-sandi', [AdminController::class, 'perbaruiKataSandiPengguna']);
        Route::put('/pengguna/{id}/status', [AdminController::class, 'ubahStatusPengguna']);
        Route::delete('/pengguna/{id}', [AdminController::class, 'hapusPengguna']);

        // 6. Pengelolaan Tagihan (Termasuk Filter Rentang Tanggal)
        Route::get('/tagihan', [AdminController::class, 'ambilDaftarTagihan']);
        Route::post('/tagihan', [AdminController::class, 'tambahTagihan']);
        Route::put('/tagihan/{id}', [AdminController::class, 'perbaruiTagihan']);
        Route::delete('/tagihan/{id}', [AdminController::class, 'hapusTagihan']);

        // 7. Transaksi Pembayaran (Monitoring Midtrans)
        Route::get('/transaksi', [AdminController::class, 'ambilDaftarTransaksi']);

        // 8. Laporan Administrasi & Keuangan
        Route::get('/laporan', [AdminController::class, 'ambilLaporanAdministrasi']);

        // 9. Tabungan Siswa
        Route::get('/tabungan', [AdminController::class, 'ambilDataTabungan']);

        // 10. Profil Sekolah
        Route::get('/profil-sekolah', [AdminController::class, 'ambilProfilSekolah']);
        Route::put('/profil-sekolah', [AdminController::class, 'perbaruiProfilSekolah']);

        // 11. Master Tarif Sekolah (Reguler & Inklusi)
        Route::get('/master-tarif', [TarifController::class, 'ambilMasterTarif']);
        Route::post('/master-tarif', [TarifController::class, 'simpanMasterTarif']);

        // 12. Resolusi Tarif Otomatis per Siswa (untuk modal Terbitkan Tagihan)
        Route::get('/tarif-siswa/{nomorRegistrasi}', [TarifController::class, 'resolusiTarifSiswa']);

        // 13. Daftar Siswa + Data Inklusi
        Route::get('/siswa-inklusi', [TarifController::class, 'ambilDaftarSiswaInklusi']);

        // 14. Penetapan Kategori Kebutuhan Pendampingan Siswa Inklusi
        Route::post('/kategori-inklusi', [TarifController::class, 'tetapkanKategoriInklusi']);

        // 15. Notifikasi Admin Real-Time
        Route::get('/notifikasi', [AdminController::class, 'ambilNotifikasiAdmin']);
        Route::post('/notifikasi/baca-semua', [AdminController::class, 'tandaiSemuaNotifikasiDibaca']);
        Route::post('/notifikasi/{id}/baca', [AdminController::class, 'tandaiNotifikasiDibaca']);

        // 16. Laporan Pengeluaran & Kategori Pengeluaran Sekolah
        Route::get('/pengeluaran/ringkasan', [PengeluaranController::class, 'ambilRingkasanDanGrafik']);
        Route::get('/pengeluaran', [PengeluaranController::class, 'ambilDaftarPengeluaran']);
        Route::post('/pengeluaran', [PengeluaranController::class, 'tambahPengeluaran']);
        Route::get('/pengeluaran/{id}', [PengeluaranController::class, 'ambilDetailPengeluaran']);
        Route::post('/pengeluaran/{id}', [PengeluaranController::class, 'perbaruiPengeluaran']);
        Route::put('/pengeluaran/{id}', [PengeluaranController::class, 'perbaruiPengeluaran']);
        Route::delete('/pengeluaran/{id}', [PengeluaranController::class, 'hapusPengeluaran']);
        Route::get('/pengeluaran/{id}/bukti', [PengeluaranController::class, 'unduhBuktiPengeluaran']);

        Route::get('/pengeluaran-kategori', [PengeluaranController::class, 'ambilDaftarKategori']);
        Route::post('/pengeluaran-kategori', [PengeluaranController::class, 'tambahKategori']);
        Route::put('/pengeluaran-kategori/{id}', [PengeluaranController::class, 'perbaruiKategori']);

        Route::get('/pengeluaran-laporan', [PengeluaranController::class, 'ambilLaporanPengeluaran']);
    });

    // =====================================================================
    // 5. PORTAL SISWA / WALI MURID
    // =====================================================================
    Route::prefix('siswa')->middleware(['jwt.auth:siswa'])->group(function () {
        Route::get('/profil/{nomorRegistrasi}', [SiswaDashboardController::class, 'ambilProfil']);
        Route::put('/profil/{nomorRegistrasi}', [SiswaDashboardController::class, 'perbaruiProfil']);
        Route::get('/ringkasan/{nomorRegistrasi}', [SiswaDashboardController::class, 'ambilRingkasan']);
        Route::get('/tagihan/{nomorRegistrasi}', [SiswaDashboardController::class, 'ambilDaftarTagihan']);
        Route::get('/laporan/{nomorRegistrasi}', [SiswaDashboardController::class, 'ambilLaporan']);
        Route::get('/transaksi/{nomorRegistrasi}', [SiswaDashboardController::class, 'ambilRiwayatTransaksi']);
        Route::get('/tabungan/{nomorRegistrasi}', [SiswaDashboardController::class, 'ambilDataTabungan']);
        Route::post('/tabungan/topup-midtrans', [SiswaDashboardController::class, 'buatTopupTabunganMidtrans']);
        Route::post('/tabungan/cek-status-topup', [SiswaDashboardController::class, 'cekStatusTopupTabunganMidtrans']);
        Route::post('/pembayaran/buat-transaksi', [SiswaDashboardController::class, 'buatTransaksiPembayaran']);
        Route::post('/pembayaran/cek-status', [SiswaDashboardController::class, 'cekStatusPembayaran']);
        Route::post('/pembayaran/bayar-dengan-tabungan', [SiswaDashboardController::class, 'bayarDenganTabungan']);
        Route::post('/pembayaran/simulasi-bayar', [SiswaDashboardController::class, 'simulasiBayarTagihan']);
    });
});
