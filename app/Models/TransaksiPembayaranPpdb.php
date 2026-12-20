<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TransaksiPembayaranPpdb extends Model
{
    protected $table = 'transaksi_pembayaran_ppdb';
    protected $primaryKey = 'id';

    const CREATED_AT = 'dibuat_pada';
    const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nomor_transaksi',
        'nomor_registrasi',
        'nominal',
        'status_pembayaran',
        'metode_pembayaran',
        'midtrans_order_id',
        'midtrans_transaction_id',
        'midtrans_payment_type',
        'midtrans_snap_token',
        'midtrans_redirect_url',
        'midtrans_status_transaksi',
        'rincian_notifikasi_raw',
        'dibayar_pada',
    ];

    public function pendaftaran()
    {
        return $this->belongsTo(PendaftaranSiswaBaru::class, 'nomor_registrasi', 'nomor_registrasi');
    }
}
