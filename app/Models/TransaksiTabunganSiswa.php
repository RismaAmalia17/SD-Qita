<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TransaksiTabunganSiswa extends Model
{
    protected $table = 'transaksi_tabungan_siswa';
    protected $primaryKey = 'id';
    public $timestamps = false; // Kolom hanya dibuat_pada

    protected $fillable = [
        'nomor_transaksi',
        'nomor_registrasi',
        'tipe_transaksi',
        'nominal',
        'saldo_sebelum',
        'saldo_sesudah',
        'keterangan',
        'metode',
        'status',
        'midtrans_order_id',
        'midtrans_transaction_id',
        'midtrans_payment_type',
        'midtrans_transaction_status',
        'va_number',
        'biller_code',
        'qr_url',
        'waktu_kedaluwarsa',
        'riwayat_notifikasi',
        'dibuat_pada',
    ];

    protected $casts = [
        'riwayat_notifikasi' => 'array',
    ];

    public function tabungan()
    {
        return $this->belongsTo(TabunganSiswa::class, 'nomor_registrasi', 'nomor_registrasi');
    }
}
