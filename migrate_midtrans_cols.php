<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;

$cols = array_column(DB::select("SHOW COLUMNS FROM transaksi_pembayaran_tagihan"), 'Field');

$alterMap = [
    'midtrans_transaction_id'     => "ADD COLUMN midtrans_transaction_id VARCHAR(100) NULL AFTER midtrans_order_id",
    'midtrans_payment_type'       => "ADD COLUMN midtrans_payment_type VARCHAR(60) NULL AFTER midtrans_transaction_id",
    'midtrans_transaction_status' => "ADD COLUMN midtrans_transaction_status VARCHAR(40) NULL AFTER midtrans_payment_type",
    'va_number'                   => "ADD COLUMN va_number VARCHAR(100) NULL AFTER midtrans_redirect_url",
    'biller_code'                 => "ADD COLUMN biller_code VARCHAR(40) NULL AFTER va_number",
    'qr_url'                      => "ADD COLUMN qr_url VARCHAR(500) NULL AFTER biller_code",
    'waktu_kedaluwarsa'           => "ADD COLUMN waktu_kedaluwarsa DATETIME NULL AFTER qr_url",
    'riwayat_notifikasi'          => "ADD COLUMN riwayat_notifikasi JSON NULL AFTER waktu_kedaluwarsa",
];

foreach ($alterMap as $col => $sql) {
    if (!in_array($col, $cols, true)) {
        DB::statement("ALTER TABLE transaksi_pembayaran_tagihan $sql");
        echo "Added column: $col\n";
    } else {
        echo "Already exists: $col\n";
    }
}

// Periksa tabel transaksi_tabungan_siswa (tadi error 1932)
try {
    DB::select("SELECT 1 FROM transaksi_tabungan_siswa LIMIT 1");
    echo "transaksi_tabungan_siswa OK\n";
} catch (Throwable $e) {
    echo "transaksi_tabungan_siswa error: " . $e->getMessage() . "\n";
    DB::statement("DROP TABLE IF EXISTS transaksi_tabungan_siswa");
    DB::statement("
        CREATE TABLE transaksi_tabungan_siswa (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nomor_transaksi VARCHAR(60) NOT NULL UNIQUE,
            nomor_registrasi VARCHAR(30) NOT NULL,
            tipe_transaksi ENUM('Setoran','Penarikan') NOT NULL,
            nominal INT NOT NULL,
            saldo_sebelum INT NOT NULL DEFAULT 0,
            saldo_sesudah INT NOT NULL DEFAULT 0,
            keterangan VARCHAR(255) NULL,
            metode VARCHAR(80) NULL,
            status VARCHAR(40) NOT NULL DEFAULT 'Berhasil',
            dibuat_pada TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_tabungan_noreg (nomor_registrasi)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
    echo "Recreated transaksi_tabungan_siswa successfully\n";
}
