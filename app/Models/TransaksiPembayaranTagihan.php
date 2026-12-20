<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TransaksiPembayaranTagihan extends Model
{
    protected $table = 'transaksi_pembayaran_tagihan';
    protected $primaryKey = 'id';

    const CREATED_AT = 'dibuat_pada';
    const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nomor_transaksi',
        'nomor_tagihan',
        'nomor_registrasi',
        'nominal',
        'metode_pembayaran',
        'status_transaksi',
        'midtrans_order_id',
        'midtrans_transaction_id',
        'midtrans_payment_type',
        'midtrans_transaction_status',
        'midtrans_snap_token',
        'midtrans_redirect_url',
        'va_number',
        'biller_code',
        'qr_url',
        'waktu_kedaluwarsa',
        'riwayat_notifikasi',
        'dibayar_pada',
        'keterangan',
    ];

    protected $casts = [
        'riwayat_notifikasi' => 'array',
    ];

    public function tagihan()
    {
        return $this->belongsTo(TagihanSiswa::class, 'nomor_tagihan', 'nomor_tagihan');
    }

    public function siswa()
    {
        return $this->belongsTo(DataSiswaAktif::class, 'nomor_registrasi', 'nomor_registrasi');
    }
}
