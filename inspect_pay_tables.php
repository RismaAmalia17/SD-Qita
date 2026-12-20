<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Support\Facades\DB;

foreach (['transaksi_pembayaran_tagihan', 'tabungan_siswa', 'transaksi_tabungan_siswa'] as $t) {
    echo "=== $t ===\n";
    foreach (DB::select("SHOW COLUMNS FROM $t") as $col) {
        echo "  {$col->Field} ({$col->Type})\n";
    }
}
