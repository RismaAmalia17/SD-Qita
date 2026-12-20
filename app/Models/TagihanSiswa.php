<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TagihanSiswa extends Model
{
    protected $table = 'tagihan_siswa';
    protected $primaryKey = 'id';

    const CREATED_AT = 'dibuat_pada';
    const UPDATED_AT = 'diperbarui_pada';

    protected $fillable = [
        'nomor_tagihan',
        'nomor_registrasi',
        'kategori',
        'judul_tagihan',
        'periode_bulan',
        'periode_tahun',
        'tahun_ajaran',
        'jalur_pendaftaran',
        'gelombang_pendaftaran',
        'kategori_pendampingan',
        'master_tarif_id',
        'komponen_biaya',
        'rincian_snapshot',
        'tanggal_penerbitan',
        'nominal',
        'nominal_terbayar',
        'tanggal_jatuh_tempo',
        'status',
        'keterangan',
    ];

    protected $casts = [
        'rincian_snapshot' => 'array',
    ];

    public function siswa()
    {
        return $this->belongsTo(DataSiswaAktif::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    public function pendaftaran()
    {
        return $this->belongsTo(PendaftaranSiswaBaru::class, 'nomor_registrasi', 'nomor_registrasi');
    }

    public function transaksi()
    {
        return $this->hasMany(TransaksiPembayaranTagihan::class, 'nomor_tagihan', 'nomor_tagihan');
    }
}
