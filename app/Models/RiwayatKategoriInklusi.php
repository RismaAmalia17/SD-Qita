<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RiwayatKategoriInklusi extends Model
{
    protected $table = 'riwayat_kategori_inklusi';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'nomor_registrasi',
        'kategori_pendampingan',
        'tanggal_penetapan',
        'petugas_penetap',
        'catatan_asesmen',
        'dibuat_pada',
    ];
}
