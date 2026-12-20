<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NotifikasiAdmin extends Model
{
    protected $table = 'notifikasi_admin';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'judul',
        'pesan',
        'tipe',
        'nomor_registrasi',
        'nama_siswa',
        'nomor_transaksi',
        'nominal',
        'sudah_dibaca',
        'dibuat_pada',
        'dibaca_pada',
    ];

    protected $casts = [
        'sudah_dibaca' => 'boolean',
        'nominal' => 'integer',
    ];
}
